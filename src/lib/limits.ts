/** Max new AI trips one caller can create in a rolling hour. */
export const TRIPS_PER_HOUR = 5;

export function overTripLimit(createdLastHour: number) {
  return createdLastHour >= TRIPS_PER_HOUR;
}

/** Normalise a typed or pasted trip code: uppercase, drop spaces/dashes, max 6 chars. */
export function normaliseCode(input: string) {
  return input.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6);
}
