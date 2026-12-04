import { afterEach, describe, expect, it, vi } from "vitest";
import { track } from "./lighthouse";

const g = globalThis as { window?: unknown };

describe("lighthouse track", () => {
  afterEach(() => delete g.window);

  it("sends only the event name", () => {
    const spy = vi.fn();
    g.window = { lighthouse: { track: spy } };
    track("trip_created");
    expect(spy).toHaveBeenCalledWith("trip_created");
  });

  it("does nothing when the script isn't there (server render)", () => {
    expect(() => track("trip_shared")).not.toThrow();
  });
});
