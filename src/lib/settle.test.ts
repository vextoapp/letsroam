import { describe, expect, it } from "vitest";
import { settleUp } from "./settle";

describe("settleUp", () => {
  it("splits evenly: one person paid $120 for three, the other two pay $40 each", () => {
    const t = settleUp(["A", "B", "C"], [{ paidBy: "A", cents: 12000 }]);
    expect(t).toEqual([
      { from: "B", to: "A", cents: 4000 },
      { from: "C", to: "A", cents: 4000 },
    ]);
  });
  it("returns nothing when everyone paid the same", () => {
    expect(settleUp(["A", "B"], [{ paidBy: "A", cents: 500 }, { paidBy: "B", cents: 500 }])).toEqual([]);
  });
});
