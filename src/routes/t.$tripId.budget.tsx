import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Trash2 } from "lucide-react";
import { Card, SectionTitle } from "@/components/CheckItem";
import { useTripCtx } from "@/lib/trip-context";
import { money, uid } from "@/lib/trip-client";
import { settleUp } from "@/lib/settle";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/t/$tripId/budget")({ staticData: { sitemap: false }, component: Budget });

const CATS = ["Fuel", "Food", "Groceries", "Stay", "Activities", "Other"];

function Budget() {
  const { plan, bundle, me, op } = useTripCtx();
  const members = bundle.trip.brief.members;
  const cur = plan.currency;
  const [f, setF] = useState({ label: "", amount: "", cat: "Food", day: 0, paidBy: me });
  const total = bundle.expenses.reduce((s, e) => s + e.amount_cents, 0);
  const planned = plan.days.reduce((s, d) => s + d.budgetHigh * 100, 0);
  const transfers = settleUp(members, bundle.expenses.map((e) => ({ paidBy: e.paid_by, cents: e.amount_cents })));

  return (
    <div className="space-y-6">
      <SectionTitle kicker="Money">Budget & actuals</SectionTitle>
      <Card className="grid grid-cols-3 text-center">
        <div><p className="font-display text-3xl text-primary">{money(total, cur)}</p><p className="text-[10px] uppercase tracking-widest text-muted-foreground">spent</p></div>
        <div><p className="font-display text-3xl">{money(planned, cur)}</p><p className="text-[10px] uppercase tracking-widest text-muted-foreground">planned max</p></div>
        <div><p className="font-display text-3xl">{money(Math.round(total / Math.max(1, members.length)), cur)}</p><p className="text-[10px] uppercase tracking-widest text-muted-foreground">each</p></div>
      </Card>

      <Card>
        <h3 className="mb-2 font-semibold">Log a spend</h3>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const cents = Math.round(parseFloat(f.amount) * 100);
            if (!f.label.trim() || !(cents > 0)) return;
            op({ op: "addExpense", id: uid(), dayIndex: f.day, category: f.cat, label: f.label.trim(), amountCents: cents, paidBy: f.paidBy });
            setF({ ...f, label: "", amount: "" });
          }}
          className="grid grid-cols-2 gap-2 text-sm"
        >
          <input value={f.label} onChange={(e) => setF({ ...f, label: e.target.value })} placeholder="What for?" className="col-span-2 rounded-lg border border-input bg-background px-3 py-2" />
          <input value={f.amount} onChange={(e) => setF({ ...f, amount: e.target.value })} inputMode="decimal" placeholder="Amount" className="rounded-lg border border-input bg-background px-3 py-2" />
          <select value={f.paidBy} onChange={(e) => setF({ ...f, paidBy: e.target.value })} className="rounded-lg border border-input bg-background px-3 py-2" aria-label="Paid by">
            {members.map((m) => <option key={m}>{m}</option>)}
          </select>
          <select value={f.cat} onChange={(e) => setF({ ...f, cat: e.target.value })} className="rounded-lg border border-input bg-background px-3 py-2" aria-label="Category">
            {CATS.map((c) => <option key={c}>{c}</option>)}
          </select>
          <select value={f.day} onChange={(e) => setF({ ...f, day: Number(e.target.value) })} className="rounded-lg border border-input bg-background px-3 py-2" aria-label="Day">
            {plan.days.map((d, i) => <option key={d.id} value={i}>Day {i + 1}</option>)}
          </select>
          <button className="col-span-2 rounded-lg bg-primary py-2 font-semibold text-primary-foreground">Add</button>
        </form>
      </Card>

      <section className="space-y-2">
        {plan.days.map((d, i) => {
          const spent = bundle.expenses.filter((e) => e.day_index === i).reduce((s, e) => s + e.amount_cents, 0);
          const over = spent > d.budgetHigh * 100;
          return (
            <Card key={d.id} className="p-3">
              <div className="flex justify-between text-sm">
                <span>Day {i + 1} · {d.title}</span>
                <span className={cn(over && "text-destructive")}>{money(spent, cur)} / {money(d.budgetLow * 100, cur)}–{money(d.budgetHigh * 100, cur)}</span>
              </div>
              <div className="mt-2 h-1.5 rounded-full bg-secondary">
                <div className={cn("h-full rounded-full", over ? "bg-destructive" : "bg-primary")} style={{ width: `${Math.min(100, (spent / Math.max(1, d.budgetHigh * 100)) * 100)}%` }} />
              </div>
            </Card>
          );
        })}
      </section>

      <section>
        <h3 className="trip-heading mb-2 text-2xl">Settle up</h3>
        <Card>
          {transfers.length === 0 ? <p className="text-sm text-muted-foreground">All square.</p> : transfers.map((t, i) => (
            <p key={i} className="py-1 text-sm"><b>{t.from}</b> pays <b>{t.to}</b> <span className="text-primary">{money(t.cents, cur)}</span></p>
          ))}
        </Card>
      </section>

      <section className="space-y-2">
        <h3 className="trip-heading text-2xl">All spends</h3>
        {bundle.expenses.map((e) => (
          <div key={e.id} className="flex items-center justify-between rounded-lg border border-border bg-card px-3 py-2 text-sm">
            <span>
              {e.label}
              <span className="block text-xs text-muted-foreground">{e.category} · Day {e.day_index + 1} · {e.paid_by}</span>
            </span>
            <span className="flex items-center gap-3">
              {money(e.amount_cents, cur)}
              <button aria-label="Delete spend" onClick={() => op({ op: "deleteExpense", id: e.id })} className="text-muted-foreground hover:text-destructive"><Trash2 className="h-4 w-4" /></button>
            </span>
          </div>
        ))}
      </section>
    </div>
  );
}
