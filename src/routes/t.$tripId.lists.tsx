import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Plus } from "lucide-react";
import { Card, CheckItem, ProgressBar, SectionTitle, useCheckMap } from "@/components/CheckItem";
import { useTripCtx } from "@/lib/trip-context";
import { newId } from "@/lib/plan-schema";

export const Route = createFileRoute("/t/$tripId/lists")({ staticData: { sitemap: false }, component: Lists });

function Lists() {
  const { plan, me, op } = useTripCtx();
  const checks = useCheckMap();
  const [item, setItem] = useState("");
  const cats = [...new Set(plan.packing.map((p) => p.category))];
  const mineKey = (id: string) => `pack:${me}:${id}`;
  const done = plan.packing.filter((p) => checks.has(mineKey(p.id))).length;
  const myRole = plan.roles.find((r) => r.member === me);

  return (
    <div className="space-y-6">
      {myRole && (
        <section>
          <SectionTitle kicker={`${myRole.emoji} ${myRole.role}`}>Your bring-list</SectionTitle>
          <Card>
            {myRole.bringList.length ? myRole.bringList.map((b) => <CheckItem key={b} itemKey={`role:${me}:${b}`} label={b} />) : <p className="text-sm text-muted-foreground">Nothing assigned.</p>}
          </Card>
        </section>
      )}

      <section>
        <SectionTitle kicker="Just for you">Your packing list</SectionTitle>
        <p className="-mt-2 mb-3 text-xs text-muted-foreground">Everyone has their own ticks on this list.</p>
        <ProgressBar done={done} total={plan.packing.length} />
        <div className="mt-3 space-y-3">
          {cats.map((c) => (
            <Card key={c}>
              <h3 className="trip-heading text-xl text-primary">{c}</h3>
              {plan.packing.filter((p) => p.category === c).map((p) => <CheckItem key={p.id} itemKey={mineKey(p.id)} label={p.item} />)}
            </Card>
          ))}
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!item.trim()) return;
            const next = structuredClone(plan);
            next.packing.push({ id: newId(), category: "Added by the crew", item: item.trim() });
            op({ op: "setPlan", plan: next });
            setItem("");
          }}
          className="mt-3 flex gap-2"
        >
          <input value={item} onChange={(e) => setItem(e.target.value)} placeholder="Add an item for everyone" className="min-w-0 flex-1 rounded-lg border border-input bg-card px-3 py-2 text-sm" />
          <button className="rounded-lg bg-primary px-3 text-primary-foreground" aria-label="Add item"><Plus className="h-4 w-4" /></button>
        </form>
      </section>
    </div>
  );
}
