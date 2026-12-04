// Product events for Lighthouse (lighthouse.vexto.app), loaded in __root.tsx. Cookie-free; it sends
// nothing from localhost. Never put trip names, crew names, codes, ids or anything typed in props.
export type RoamEvent = "trip_created" | "trip_shared";

type Lighthouse = { track(name: string, props?: Record<string, string | number>): void };

export function track(name: RoamEvent): void {
  (globalThis as { window?: { lighthouse?: Lighthouse } }).window?.lighthouse?.track(name);
}
