import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Plus, Trash2, Wallet } from "lucide-react";
import { BUDGET, BUDGET_TOTAL_HIGH, BUDGET_TOTAL_LOW, CREW, EXPENSE_CATEGORIES } from "@/lib/trip-data";
import { useCrew } from "@/lib/crew-context";
import { money, useAddExpense, useDeleteExpense, useExpenses, type ExpenseRow } from "@/lib/trip-state";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_gated/budget")({
  head: () => ({
    meta: [
      { title: "Trip Budget & Spend Tracker | Boy Trip HQ" },
      {
        name: "description",
        content:
          "Planned budget versus what we actually spent each day of the Canberra to Twelve Apostles trip, with a live settle-up between the four of us.",
      },
      { property: "og:title", content: "Trip Budget & Spend Tracker" },
      {
        property: "og:description",
        content: "Fuel, food, campsite and groceries — planned vs actual, plus who owes who.",
      },
    ],
  }),
  component: BudgetPage,
});

const nameOf = (id: string) => CREW.find((c) => c.id === id)?.name ?? id;

function BudgetPage() {
  const { me } = useCrew();
  const { data: expenses } = useExpenses();
  const rows = expenses ?? [];

  const spent = rows.reduce((s, r) => s + r.amount_cents, 0);
  const plannedLow = BUDGET_TOTAL_LOW * 100;
  const plannedHigh = BUDGET_TOTAL_HIGH * 100;
  const perPerson = Math.round(spent / CREW.length);

  const byCategory = useMemo(() => {
    return EXPENSE_CATEGORIES.map((c) => ({
      ...c,
      cents: rows.filter((r) => r.category === c.id).reduce((s, r) => s + r.amount_cents, 0),
    }))
      .filter((c) => c.cents > 0)
      .sort((a, b) => b.cents - a.cents);
  }, [rows]);

  const paid = CREW.map((c) => ({
    crew: c,
    cents: rows.filter((r) => r.paid_by === c.id).reduce((s, r) => s + r.amount_cents, 0),
  }));

  const settlements = useMemo(() => {
    const balances = paid.map((p) => ({ id: p.crew.id, delta: p.cents - perPerson }));
    const debtors = balances.filter((b) => b.delta < -50).map((b) => ({ ...b }));
    const creditors = balances.filter((b) => b.delta > 50).map((b) => ({ ...b }));
    const out: { from: string; to: string; cents: number }[] = [];
    let i = 0;
    let j = 0;
    while (i < debtors.length && j < creditors.length) {
      const d = debtors[i]!;
      const c = creditors[j]!;
      const amount = Math.min(-d.delta, c.delta);
      if (amount > 50) out.push({ from: d.id, to: c.id, cents: amount });
      d.delta += amount;
      c.delta -= amount;
      if (-d.delta <= 50) i++;
      if (c.delta <= 50) j++;
    }
    return out;
  }, [paid, perPerson]);

  return (
    <div className="space-y-6">
      <header>
        <h1 className="trip-heading text-3xl">Budget</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Log every receipt as you go — totals and the settle-up update live for all four of us.
        </p>
      </header>

      {/* Summary */}
      <section className="rounded-2xl border border-border bg-card p-4">
        <div className="flex items-center gap-2">
          <Wallet className="h-4 w-4 text-primary" />
          <h2 className="font-display text-xl uppercase">Where we're at</h2>
        </div>
        <div className="mt-3 grid grid-cols-3 gap-2 text-center">
          <div className="rounded-xl bg-secondary/60 py-3">
            <div className="font-display text-2xl leading-none text-primary">{money(spent)}</div>
            <div className="mt-1 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
              Spent
            </div>
          </div>
          <div className="rounded-xl bg-secondary/60 py-3">
            <div className="font-display text-2xl leading-none">
              {money(plannedLow)}–{money(plannedHigh)}
            </div>
            <div className="mt-1 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
              Planned
            </div>
          </div>
          <div className="rounded-xl bg-secondary/60 py-3">
            <div className="font-display text-2xl leading-none">{money(perPerson)}</div>
            <div className="mt-1 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
              Each so far
            </div>
          </div>
        </div>
        <PlanBar spent={spent} low={plannedLow} high={plannedHigh} />
        <p className="mt-2 text-xs text-muted-foreground">
          {spent > plannedHigh
            ? `We're ${money(spent - plannedHigh)} over the top of the plan.`
            : `${money(Math.max(0, plannedHigh - spent))} left before we hit the top of the plan.`}
        </p>
      </section>

      <AddExpense defaultDay="friday" />

      {/* Per day */}
      <section className="space-y-3">
        <h2 className="trip-heading text-2xl">Day by day</h2>
        {BUDGET.map((day) => {
          const dayRows = rows.filter((r) => r.day_id === day.id);
          const actual = dayRows.reduce((s, r) => s + r.amount_cents, 0);
          const low = day.lines.reduce((s, l) => s + l.low, 0) * 100;
          const high = day.lines.reduce((s, l) => s + l.high, 0) * 100;
          const over = actual > high;
          return (
            <section key={day.id} className="rounded-2xl border border-border bg-card p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-display text-xl uppercase leading-tight">{day.label}</h3>
                  <p className="text-[11px] uppercase tracking-wider text-muted-foreground">
                    {day.date} · planned {money(low)}–{money(high)}
                  </p>
                </div>
                <span
                  className={cn(
                    "rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider",
                    actual === 0
                      ? "bg-secondary text-muted-foreground"
                      : over
                        ? "bg-destructive/20 text-destructive"
                        : "bg-primary/15 text-primary",
                  )}
                >
                  {actual === 0
                    ? "Nothing yet"
                    : over
                      ? `${money(actual - high)} over`
                      : `${money(Math.max(0, low - actual))} under`}
                </span>
              </div>

              <PlanBar spent={actual} low={low} high={high} />
              <p className="mt-1.5 text-xs text-muted-foreground">
                Spent <span className="font-semibold text-foreground">{money(actual)}</span>
              </p>

              <ul className="mt-3 space-y-1.5 border-t border-border pt-3">
                {day.lines.map((line) => (
                  <li key={line.id} className="flex items-start justify-between gap-3 text-xs">
                    <span className="min-w-0">
                      <span className="text-foreground">{line.label}</span>
                      {line.note && (
                        <span className="block text-muted-foreground">{line.note}</span>
                      )}
                    </span>
                    <span className="shrink-0 text-muted-foreground">
                      ${line.low}–{line.high}
                    </span>
                  </li>
                ))}
              </ul>

              {dayRows.length > 0 && (
                <div className="mt-3 border-t border-border pt-2">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                    Actual spend
                  </p>
                  <div className="mt-1 divide-y divide-border/60">
                    {dayRows.map((r) => (
                      <ExpenseRowItem key={r.id} row={r} canDelete={r.paid_by === me?.id} />
                    ))}
                  </div>
                </div>
              )}
            </section>
          );
        })}
      </section>

      {/* Categories */}
      {byCategory.length > 0 && (
        <section className="rounded-2xl border border-border bg-card p-4">
          <h2 className="font-display text-xl uppercase">Where the money went</h2>
          <div className="mt-3 space-y-2.5">
            {byCategory.map((c) => (
              <div key={c.id}>
                <div className="mb-1 flex items-center justify-between gap-2 text-xs">
                  <span>{c.label}</span>
                  <span className="text-muted-foreground">{money(c.cents)}</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-secondary">
                  <div
                    className="h-full rounded-full bg-primary"
                    style={{ width: `${spent ? (c.cents / spent) * 100 : 0}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Settle up */}
      <section className="rounded-2xl border border-border bg-card p-4">
        <h2 className="font-display text-xl uppercase">Settle up</h2>
        <p className="text-[11px] uppercase tracking-wider text-muted-foreground">
          Fair share {money(perPerson)} each
        </p>
        <div className="mt-3 space-y-2">
          {paid.map((p) => (
            <div key={p.crew.id} className="flex items-center justify-between gap-3 text-sm">
              <span className="font-display text-lg uppercase">{p.crew.name}</span>
              <span className="text-muted-foreground">
                paid {money(p.cents)}
                <span
                  className={cn(
                    "ml-2 font-semibold",
                    p.cents - perPerson >= 0 ? "text-primary" : "text-accent",
                  )}
                >
                  {p.cents - perPerson >= 0 ? "+" : "−"}
                  {money(Math.abs(p.cents - perPerson))}
                </span>
              </span>
            </div>
          ))}
        </div>
        <div className="mt-3 border-t border-border pt-3">
          {settlements.length === 0 ? (
            <p className="text-xs text-muted-foreground">All square — nothing to settle right now.</p>
          ) : (
            <ul className="space-y-1 text-sm">
              {settlements.map((s, i) => (
                <li key={i}>
                  <span className="font-semibold">{nameOf(s.from)}</span> owes{" "}
                  <span className="font-semibold">{nameOf(s.to)}</span>{" "}
                  <span className="text-primary">{money(s.cents)}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}

function PlanBar({ spent, low, high }: { spent: number; low: number; high: number }) {
  const scale = Math.max(high, spent, 1);
  return (
    <div className="relative mt-3 h-2.5 overflow-hidden rounded-full bg-secondary">
      <div
        className="absolute inset-y-0 left-0 bg-muted-foreground/25"
        style={{ width: `${(high / scale) * 100}%` }}
      />
      <div
        className={cn(
          "absolute inset-y-0 left-0 rounded-full",
          spent > high ? "bg-destructive" : "bg-primary",
        )}
        style={{ width: `${(spent / scale) * 100}%` }}
      />
      <div
        className="absolute inset-y-0 w-px bg-foreground/50"
        style={{ left: `${(low / scale) * 100}%` }}
      />
    </div>
  );
}

function ExpenseRowItem({ row, canDelete }: { row: ExpenseRow; canDelete: boolean }) {
  const del = useDeleteExpense();
  const cat = EXPENSE_CATEGORIES.find((c) => c.id === row.category)?.label ?? row.category;
  return (
    <div className="flex items-center gap-3 py-2">
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm">{row.label}</p>
        <p className="text-[11px] text-muted-foreground">
          {cat} · paid by {nameOf(row.paid_by)}
        </p>
      </div>
      <span className="font-display text-lg text-primary">{money(row.amount_cents)}</span>
      {canDelete && (
        <button
          onClick={() => del.mutate(row.id)}
          aria-label="Delete expense"
          className="text-muted-foreground transition-colors hover:text-destructive"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}

export function AddExpense({ defaultDay }: { defaultDay: string }) {
  const { me } = useCrew();
  const add = useAddExpense();
  const [label, setLabel] = useState("");
  const [amount, setAmount] = useState("");
  const [dayId, setDayId] = useState(defaultDay);
  const [category, setCategory] = useState<string>("food");
  const [paidBy, setPaidBy] = useState(me?.id ?? CREW[0]!.id);

  const cents = Math.round(parseFloat(amount || "0") * 100);
  const valid = label.trim().length > 0 && cents > 0;

  const submit = () => {
    if (!valid) return;
    add.mutate(
      { dayId, category, label: label.trim(), amountCents: cents, paidBy },
      {
        onSuccess: () => {
          setLabel("");
          setAmount("");
        },
      },
    );
  };

  const selectClass =
    "h-10 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground";

  return (
    <section className="rounded-2xl border border-border bg-card p-4">
      <h2 className="font-display text-xl uppercase">Log a spend</h2>
      <div className="mt-3 space-y-2">
        <div className="flex gap-2">
          <Input
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            placeholder="What was it? e.g. Fuel, Goulburn"
            className="flex-1"
          />
          <Input
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            inputMode="decimal"
            placeholder="$0"
            className="w-24"
          />
        </div>
        <div className="grid grid-cols-3 gap-2">
          <select className={selectClass} value={dayId} onChange={(e) => setDayId(e.target.value)}>
            {BUDGET.map((d) => (
              <option key={d.id} value={d.id}>
                {d.label}
              </option>
            ))}
          </select>
          <select
            className={selectClass}
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            {EXPENSE_CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
          </select>
          <select className={selectClass} value={paidBy} onChange={(e) => setPaidBy(e.target.value)}>
            {CREW.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} paid
              </option>
            ))}
          </select>
        </div>
        <Button className="w-full" disabled={!valid || add.isPending} onClick={submit}>
          <Plus className="mr-1.5 h-4 w-4" /> Add expense
        </Button>
      </div>
    </section>
  );
}
