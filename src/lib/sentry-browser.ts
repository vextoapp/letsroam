import * as Sentry from "@sentry/react";
import { SENTRY_DSN, EXPECTED_ERRORS, dataCollection, scrubEvent } from "./sentry-options";

let started = false;

export function initSentry(): void {
  if (started || !SENTRY_DSN || typeof window === "undefined") return;
  started = true;
  Sentry.init({
    dsn: SENTRY_DSN,
    environment: import.meta.env.MODE,
    dataCollection,
    ignoreErrors: EXPECTED_ERRORS,
    integrations: (defaults) => defaults.filter((i) => i.name !== "Breadcrumbs"),
    beforeBreadcrumb: () => null,
    beforeSend: scrubEvent,
  });
}

export const captureError = (error: unknown) => {
  if (started) Sentry.captureException(error);
};
