import { createFileRoute } from "@tanstack/react-router";
import { Share2 } from "lucide-react";
import { Card } from "@/components/CheckItem";
import { useTripCtx } from "@/lib/trip-context";
import { money } from "@/lib/trip-client";

export const Route = createFileRoute("/t/$tripId/recap")({ staticData: { sitemap: false }, component: Recap });

function Recap() {
  const { plan, bundle } = useTripCtx();
  const members = bundle.trip.brief.members;
  const done = new Set(bundle.checks.map((c) => c.item_key));
  const allStops = plan.days.flatMap((d) => d.stops);
  const stopsDone = allStops.filter((s) => done.has(`stop:${s.id}`));
  const sightsDone = plan.sights.filter((s) => done.has(`sight:${s.id}`));
  const total = bundle.expenses.reduce((s, e) => s + e.amount_cents, 0);
  const paid = members.map((m) => ({ m, c: bundle.expenses.filter((e) => e.paid_by === m).reduce((s, e) => s + e.amount_cents, 0) }));
  const ticks = members.map((m) => ({ m, n: bundle.checks.filter((c) => c.done_by === m).length }));
  const notes = members.map((m) => ({ m, n: bundle.notes.filter((x) => x.author === m).length }));
  const top = <T extends { m: string }>(arr: T[], k: keyof T) => [...arr].sort((a, b) => Number(b[k]) - Number(a[k]))[0];
  const food = bundle.expenses.filter((e) => /food|grocer/i.test(e.category));
  const foodie = top(members.map((m) => ({ m, c: food.filter((e) => e.paid_by === m).reduce((s, e) => s + e.amount_cents, 0) })), "c");

  const awards = [
    { t: "Big Spender", e: "💸", who: top(paid, "c"), v: (x: { c: number }) => money(x.c, plan.currency) },
    { t: "Ticker-in-Chief", e: "✅", who: top(ticks, "n"), v: (x: { n: number }) => `${x.n} ticks` },
    { t: "Trip Poet", e: "✍️", who: top(notes, "n"), v: (x: { n: number }) => `${x.n} notes` },
    { t: "Chief Snack Officer", e: "🍫", who: foodie, v: (x: { c: number }) => money(x.c, plan.currency) },
  ];

  const share = async () => {
    const text = `${plan.title} 🧭 ${plan.days.length} days, ${stopsDone.length} stops, ${sightsDone.length} sights, ${money(total, plan.currency)} spent. Planned on Roam.`;
    if (navigator.share) await navigator.share({ text }).catch(() => {});
    else await navigator.clipboard.writeText(text);
  };

  return (
    <div className="space-y-5">
      <div className="rounded-2xl bg-gradient-to-br from-primary/30 via-card to-accent/20 p-6">
        <p className="text-xs uppercase tracking-[0.3em] text-primary">The story of</p>
        <h1 className="trip-heading mt-1 text-5xl">{plan.title}</h1>
        <p className="mt-2 text-muted-foreground">{members.join(" · ")}</p>
        <div className="mt-6 grid grid-cols-3 gap-3 text-center">
          {[[stopsDone.length + "/" + allStops.length, "stops"], [sightsDone.length, "sights"], [money(total, plan.currency), "spent"]].map(([v, l]) => (
            <div key={String(l)}><p className="font-display text-3xl">{v}</p><p className="text-[10px] uppercase tracking-widest text-muted-foreground">{l}</p></div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {awards.map((a) => (
          <Card key={a.t} className="text-center">
            <p className="text-3xl">{a.e}</p>
            <p className="trip-heading mt-1 text-lg text-primary">{a.t}</p>
            <p className="font-semibold">{a.who?.m ?? "—"}</p>
            {a.who && <p className="text-xs text-muted-foreground">{(a.v as (x: typeof a.who) => string)(a.who)}</p>}
          </Card>
        ))}
      </div>

      <section className="space-y-3">
        {plan.days.map((d, i) => {
          const hits = d.stops.filter((s) => done.has(`stop:${s.id}`));
          return (
            <Card key={d.id}>
              <p className="text-[10px] uppercase tracking-widest text-primary">Chapter {i + 1}</p>
              <h3 className="trip-heading text-2xl">{d.title}</h3>
              <p className="text-sm text-muted-foreground">{hits.length ? hits.map((s) => s.title).join(" → ") : "No stops ticked yet."}</p>
            </Card>
          );
        })}
      </section>

      {bundle.notes.length > 0 && (
        <section>
          <h3 className="trip-heading mb-2 text-2xl">Best moments</h3>
          {bundle.notes.slice(0, 8).map((n) => (
            <blockquote key={n.id} className="mb-2 border-l-2 border-primary pl-3 text-sm">"{n.body}" <span className="text-muted-foreground">— {n.author}</span></blockquote>
          ))}
        </section>
      )}

      <button onClick={share} className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3 font-semibold text-primary-foreground">
        <Share2 className="h-5 w-5" /> Share our story
      </button>
    </div>
  );
}
