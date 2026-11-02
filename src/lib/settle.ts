export type Transfer = { from: string; to: string; cents: number };

/** Splits total spend evenly and returns the fewest simple transfers to square up. */
export function settleUp(members: string[], spends: { paidBy: string; cents: number }[]): Transfer[] {
  if (!members.length) return [];
  const total = spends.reduce((s, x) => s + x.cents, 0);
  const share = total / members.length;
  const bal = members.map((m) => ({ m, v: spends.filter((s) => s.paidBy === m).reduce((a, s) => a + s.cents, 0) - share }));
  const debtors = bal.filter((b) => b.v < -0.5).sort((a, b) => a.v - b.v);
  const creditors = bal.filter((b) => b.v > 0.5).sort((a, b) => b.v - a.v);
  const out: Transfer[] = [];
  let i = 0;
  let j = 0;
  while (i < debtors.length && j < creditors.length) {
    const d = debtors[i]!;
    const c = creditors[j]!;
    const amt = Math.min(-d.v, c.v);
    out.push({ from: d.m, to: c.m, cents: Math.round(amt) });
    d.v += amt;
    c.v -= amt;
    if (d.v > -0.5) i++;
    if (c.v < 0.5) j++;
  }
  return out;
}
