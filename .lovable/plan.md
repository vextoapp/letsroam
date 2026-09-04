# Budget Tracker + Real Grocery Shop

Two new pages, both shared live across the four of you.

## 1. Budget tracker (`/budget`)

**Planned budgets** come from the trip plan itself (Goulburn stop $20-25 pp, Apollo Bay lunch $25-35 pp, Saturday dinner $30-40 pp, campsite fee, fuel, groceries, firewood). Each day gets a planned range for the crew of four.

**Actuals** are logged by anyone:
- Add expense: amount, what it was for, category (food, fuel, campsite, groceries, firewood, other), which day, and who paid (defaults to you).
- Each expense row shows payer, amount, time, and can be deleted by the person who added it.

**What you see:**
- Top summary: total planned vs total spent, remaining, and per-person share so far.
- Per-day cards: planned range bar vs actual spent, over/under badge, and that day's expense list.
- Category breakdown (simple bars) so it's obvious where the money went.
- Settle-up strip: what each person paid vs their fair share, and who owes who (simple "Amrit owes Mohammad $32" lines).
- Grocery spend flows in as a normal expense, tagged to Thursday prep.

## 2. Grocery shop page (`/shop`)

A proper in-store shopping mode for the full list from the plan (protein, produce, dairy & pantry, snacks/drinks/gear).

- Big tap targets, sections collapsible, ticked items grey out and drop to the bottom of their section.
- **"Still to buy" toggle** hides everything already in the trolley so you can see exactly what's left.
- Live counters: total remaining, remaining per section, and an overall progress bar.
- Search/filter box for finding an item fast in the aisle.
- Optional price entry per item; the running trolley total shows at the bottom and can be pushed to the budget page as one grocery expense in a tap.
- Shows the "Shop Thursday 10th in Canberra" note plus a Maps link to a Canberra supermarket.
- Ticks are shared live, so two people can split the aisles without doubling up. Whoever ticked an item is shown next to it.
- The grocery block on the Checklists page becomes a compact summary card linking to this page, so there's one source of truth.

Both pages get added to the bottom nav and the header nav, and the dashboard gets a "spent so far" tile plus grocery progress link.

## Technical notes

- New `expenses` table (id, day_id, category, label, amount cents, paid_by, created_at) with the same open anonymous read/write policies and GRANTs as the existing trip tables, added to the realtime publication and wired into `useTripRealtime`.
- New `item_prices` table (list_key, item_id, cents, set_by) for optional grocery prices; grocery ticks keep using the existing `checks` table with `list_key: "grocery"`, so current ticks carry over.
- Planned budget figures added to `src/lib/trip-data.ts` as a typed `BUDGET` structure keyed by day, derived from the PDF numbers, with per-person and crew-total helpers.
- New hooks in `src/lib/trip-state.ts`: `useExpenses`, `useAddExpense`, `useDeleteExpense`, `useItemPrices`, `useSetItemPrice`.
- New routes `src/routes/budget.tsx` and `src/routes/shop.tsx`, each with its own `head()` metadata; nav list in `src/components/AppShell.tsx` extended.
- Money handled in integer cents; formatted with `Intl.NumberFormat` AUD.
