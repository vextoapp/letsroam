import { describe, expect, it } from "vitest";
import { normaliseCode, overTripLimit } from "./limits";

describe("trip creation limit", () => {
  it("allows the 5th trip in an hour", () => expect(overTripLimit(4)).toBe(false));
  it("blocks the 6th trip in an hour", () => expect(overTripLimit(5)).toBe(true));
});

describe("trip code input", () => {
  it("uppercases and strips spaces and dashes", () => expect(normaliseCode(" ab-c 23x ")).toBe("ABC23X"));
  it("caps at 6 characters", () => expect(normaliseCode("ABCDEFGH")).toBe("ABCDEF"));
});
