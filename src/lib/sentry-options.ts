// Shared Sentry settings for the browser and the server. Errors only: no tracing,
// replays, breadcrumbs, IPs, cookies, headers, bodies or query strings, so trip
// details, names and AI keys never leave with an error report.
// The DSN is public by design; it lives in .env.production so local dev sends nothing.
export const SENTRY_DSN = import.meta.env["VITE_SENTRY_DSN"] as string | undefined;

// Expected messages people see in the app (wrong code, limits, bad key). Not bugs.
export const EXPECTED_ERRORS = [
  "Add your own AI key",
  "Add the crew and dates first",
  "Trip not found",
  "That day doesn't exist",
  "doesn't look like a valid key",
  "sample trip",
  "Enter the trip code",
  "That AI key didn't work",
  "Your AI provider",
  // Someone closed the tab or lost signal mid-request; nothing to fix.
  "The client has disconnected",
];

export const dataCollection: {
  userInfo: false;
  cookies: false;
  httpHeaders: false;
  httpBodies: never[];
  urlQueryParams: false;
  genAI: { inputs: false; outputs: false };
} = {
  userInfo: false,
  cookies: false,
  httpHeaders: false,
  httpBodies: [],
  urlQueryParams: false,
  genAI: { inputs: false, outputs: false },
};

type SentryEvent = {
  request?: { url?: string | undefined; query_string?: unknown; data?: unknown };
  exception?: { values?: { type?: string; value?: string }[] };
  extra?: unknown;
  contexts?: { culture?: unknown };
};

export function scrubEvent<T extends SentryEvent>(event: T): T {
  if (event.request?.url) event.request.url = event.request.url.split("?")[0];
  if (event.request) {
    delete event.request.query_string;
    delete event.request.data;
  }
  // What the crashed callback was called with (event details, the clicked button's label).
  delete event.extra;
  // Timezone and language.
  delete event.contexts?.culture;
  // JSON.parse errors quote part of the input, which can be trip data.
  for (const ex of event.exception?.values ?? []) {
    if (ex.type?.endsWith("SyntaxError")) ex.value = "Invalid JSON";
  }
  return event;
}
