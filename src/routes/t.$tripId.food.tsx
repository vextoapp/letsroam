import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { ChefHat, Search, X } from "lucide-react";
import { Card, CheckItem, ProgressBar, SectionTitle, useCheckMap } from "@/components/CheckItem";
import { useTripCtx } from "@/lib/trip-context";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/t/$tripId/food")({ staticData: { sitemap: false }, component: Food });

function Food() {
  const { plan } = useTripCtx();
  const checks = useCheckMap();
  const [tab, setTab] = useState<"meals" | "shop">("meals");
  const [q, setQ] = useState("");
  const [left, setLeft] = useState(false);
  const [cook, setCook] = useState<string | null>(null);

  const groceries = plan.groceries.filter((g) => (!q || g.item.toLowerCase().includes(q.toLowerCase())) && (!left || !checks.has(`gro:${g.id}`)));
  const sections = [...new Set(plan.groceries.map((g) => g.section))];
  const doneCount = plan.groceries.filter((g) => checks.has(`gro:${g.id}`)).length;
  const meal = plan.meals.find((m) => m.id === cook);

  if (meal) {
    return (
      <div className="space-y-4">
        <button onClick={() => setCook(null)} className="flex items-center gap-1 text-sm text-muted-foreground"><X className="h-4 w-4" /> Exit cook mode</button>
        <h1 className="trip-heading text-5xl">{meal.name}</h1>
        {meal.steps.map((s, i) => (
          <CheckItem key={i} itemKey={`step:${meal.id}:${i}`} label={`${i + 1}. ${s}`} className="rounded-xl border-border bg-card p-4 text-lg [&_span]:text-lg" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-2 rounded-xl bg-secondary p-1">
        {(["meals", "shop"] as const).map((t) => (
          <button key={t} onClick={() => setTab(t)} className={cn("rounded-lg py-2 text-sm font-semibold capitalize", tab === t ? "bg-card text-primary" : "text-muted-foreground")}>
            {t === "shop" ? `Grocery shop (${plan.groceries.length - doneCount} left)` : "Meals"}
          </button>
        ))}
      </div>

      {tab === "meals" ? (
        <div className="space-y-3">
          <SectionTitle kicker="Camp kitchen">The menu</SectionTitle>
          {plan.meals.map((m) => (
            <Card key={m.id}>
              <p className="text-[10px] uppercase tracking-widest text-primary">Day {m.dayIndex + 1} · {m.slot}</p>
              <div className="flex items-center justify-between gap-2">
                <h3 className="trip-heading text-2xl">{m.name}</h3>
                <button onClick={() => setCook(m.id)} className="flex shrink-0 items-center gap-1 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground"><ChefHat className="h-4 w-4" /> Cook</button>
              </div>
              <details className="mt-2">
                <summary className="cursor-pointer text-sm text-muted-foreground">Ingredients ({m.ingredients.length})</summary>
                {m.ingredients.map((ing) => <CheckItem key={ing} itemKey={`ing:${m.id}:${ing}`} label={ing} />)}
              </details>
            </Card>
          ))}
        </div>
      ) : (
        <div className="space-y-4">
          <ProgressBar done={doneCount} total={plan.groceries.length} />
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search" className="w-full rounded-lg border border-input bg-card py-2 pl-9 pr-3 text-sm" />
            </div>
            <button onClick={() => setLeft(!left)} className={cn("rounded-lg border px-3 text-xs", left ? "border-primary bg-primary text-primary-foreground" : "border-border")}>Still to buy</button>
          </div>
          {sections.map((sec) => {
            const items = groceries.filter((g) => g.section === sec);
            if (!items.length) return null;
            return (
              <Card key={sec}>
                <h3 className="trip-heading text-xl text-primary">{sec}</h3>
                {items.map((g) => <CheckItem key={g.id} itemKey={`gro:${g.id}`} label={g.item} sub={g.qty} />)}
              </Card>
            );
          })}
          {groceries.length === 0 && <p className="text-center text-sm text-muted-foreground">Trolley's full. Nothing left to buy 🎉</p>}
        </div>
      )}
    </div>
  );
}
