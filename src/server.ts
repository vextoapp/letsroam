import "./lib/error-capture";

import * as Sentry from "@sentry/cloudflare";

import { consumeLastCapturedError } from "./lib/error-capture";
import { renderErrorPage } from "./lib/error-page";
import { SENTRY_DSN, EXPECTED_ERRORS, dataCollection, scrubEvent } from "./lib/sentry-options";

type ServerEntry = {
  fetch: (request: Request, env: unknown, ctx: unknown) => Promise<Response> | Response;
};

let serverEntryPromise: Promise<ServerEntry> | undefined;

async function getServerEntry(): Promise<ServerEntry> {
  if (!serverEntryPromise) {
    serverEntryPromise = import("@tanstack/react-start/server-entry").then(
      (m) => (m.default ?? m) as ServerEntry,
    );
  }
  return serverEntryPromise;
}

// h3 swallows in-handler throws into a normal 500 Response with body
// {"unhandled":true,"message":"HTTPError"} — try/catch alone never fires for those.
async function normalizeCatastrophicSsrResponse(response: Response): Promise<Response> {
  if (response.status < 500) return response;
  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) return response;

  const body = await response.clone().text();
  if (!isH3SwallowedErrorBody(body)) return response;

  console.error(consumeLastCapturedError() ?? new Error(`h3 swallowed SSR error: ${body}`));
  return new Response(renderErrorPage(), {
    status: 500,
    headers: { "content-type": "text/html; charset=utf-8" },
  });
}

function isH3SwallowedErrorBody(body: string): boolean {
  try {
    const payload = JSON.parse(body) as { unhandled?: unknown; message?: unknown };
    return payload.unhandled === true && payload.message === "HTTPError";
  } catch {
    return false;
  }
}

// Security headers for every server response (pages and server functions). No CSP
// yet: TanStack Start's SSR hydration uses inline scripts, which need nonces.
const SECURITY_HEADERS: Record<string, string> = {
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Strict-Transport-Security": "max-age=31536000; includeSubDomains",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=(), payment=()",
};

function withSecurityHeaders(response: Response): Response {
  const res = new Response(response.body, response);
  for (const [k, v] of Object.entries(SECURITY_HEADERS)) res.headers.set(k, v);
  // Never let the vexto.app edge cache an error. During a deploy an old edge can 404 a
  // brand-new /assets file, and a cached 404 breaks the page for hours.
  if (res.status >= 400) res.headers.set("Cache-Control", "no-store");
  return res;
}

const app = {
  async fetch(request: Request, env: unknown, ctx: unknown) {
    if (new URL(request.url).pathname === "/health.json") {
      return withSecurityHeaders(Response.json({ status: "ok" }));
    }
    try {
      const handler = await getServerEntry();
      const response = await handler.fetch(request, env, ctx);
      return withSecurityHeaders(await normalizeCatastrophicSsrResponse(response));
    } catch (error) {
      console.error(error);
      return new Response(renderErrorPage(), {
        status: 500,
        headers: { "content-type": "text/html; charset=utf-8" },
      });
    }
  },
};

// Errors only (no tracing). Disabled when the DSN is unset (local dev).
const sentryApp = Sentry.withSentry(
  () => ({
    dsn: SENTRY_DSN,
    environment: import.meta.env.MODE,
    dataCollection,
    ignoreErrors: EXPECTED_ERRORS,
    beforeBreadcrumb: () => null,
    beforeSend: scrubEvent,
  }),
  app as unknown as Parameters<typeof Sentry.withSentry>[1],
);

type CloudflareRequest = Request & {
  runtime?: { cloudflare?: { env?: unknown; context?: unknown } };
};

// Nitro calls this entry with the request only and puts Cloudflare's env and
// context on request.runtime. Pass them on so Sentry can send after replying.
export default {
  fetch(request: CloudflareRequest) {
    const cf = request.runtime?.cloudflare;
    const call = (
      sentryApp as unknown as {
        fetch: (r: Request, env: unknown, ctx: unknown) => Promise<Response>;
      }
    ).fetch;
    return call(request, cf?.env ?? {}, cf?.context);
  },
};
