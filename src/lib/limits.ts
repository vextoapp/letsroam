/** Free AI-planned trips each person gets on Roam's credits before needing their own key. */
export const FREE_PLANS_PER_CALLER = 1;
/**
 * Free AI calls per day across everyone (new plans + remixes). Roam's free planner
 * runs on Cloudflare Workers AI's free daily allowance, shared with other Vexto apps.
 */
export const FREE_AI_PER_DAY = 10;
/** Free AI remixes / rebalances per trip per day on Roam's credits. */
export const REMIX_PER_TRIP_PER_DAY = 10;

/** True when the caller has used up their free plans and must bring a key. */
export function needsOwnKey(freePlansUsed: number) {
  return freePlansUsed >= FREE_PLANS_PER_CALLER;
}

export function overRemixLimit(remixesToday: number) {
  return remixesToday >= REMIX_PER_TRIP_PER_DAY;
}

/** Normalise a typed or pasted trip code: uppercase, drop spaces/dashes, max 6 chars. */
export function normaliseCode(input: string) {
  return input.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6);
}
