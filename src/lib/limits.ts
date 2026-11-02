/** Max new AI trips one caller can create in a rolling hour. */
export const TRIPS_PER_HOUR = 5;

export function overTripLimit(createdLastHour: number) {
  return createdLastHour >= TRIPS_PER_HOUR;
}

/** Normalise a typed trip code: uppercase, strip spaces, map look-alikes to the code alphabet. */
export function normaliseCode(input: string) {
  return input
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "")
    .replace(/O/g, "0")
    .replace(/0/g, "Q")
    .replace(/[IL1]/g, "J")
    .slice(0, 6);
}
