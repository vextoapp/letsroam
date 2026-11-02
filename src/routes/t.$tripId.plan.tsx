import { loadAiKey } from "@/lib/ai-key";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowDown, ArrowUp, MapPin, Pencil, Plus, Shuffle, Trash2 } from "lucide-react";
import { Card, CheckItem, SectionTitle } from "@/components/CheckItem";
import { useTripCtx } from "@/lib/trip-context";
import { reworkDay } from "@/lib/trips.functions";
import { tripQueryKey, money } from "@/lib/trip-client";
import { KIND_EMOJI, mapsUrl, newId, type Plan, type Stop } from "@/lib/plan-schema";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/t/$tripId/plan")({ staticData: { sitemap: false }, component: PlanPage });


const REMIXES = ["Make it cheaper", "More chill", "More adventure", "Swap in a hidden gem", "Rainy-day version"];

function PlanPage() {
  const { plan, op, tripId } = useTripCtx();
  const [dayIdx, setDayIdx] = useState(0);
  const [editing, setEditing] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [err, setErr] = useState("");
  const [custom, setCustom] = useState("");
  const rework = useServerFn(reworkDay);
  const qc = useQueryClient();
  const day = plan.days[dayIdx]!;

  const update = (fn: (p: Plan) => void) => {
    const next = structuredClone(plan);
    fn(next);
    op({ op: "setPlan", plan: next });
  };
  const updateStops = (fn: (s: Stop[]) => Stop[]) => update((p) => { const d = p.days[dayIdx]!; d.stops = fn(d.stops); });

  const remix = async (request: string) => {
    setBusy(request);
    setErr("");
    try {
      await rework({ data: { tripId, dayIndex: dayIdx, request, fromTime: null, aiKey: loadAiKey() ?? undefined } });
      await qc.invalidateQueries({ queryKey: tripQueryKey(tripId) });
      setCustom("");
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Remix failed.");
    }
    setBusy(null);
  };

  return (
    <div className="space-y-5">
      <div className="flex gap-2 overflow-x-auto pb-1">
        {plan.days.map((d, i) => (
          <button key={d.id} onClick={() => setDayIdx(i)} className={cn("shrink-0 rounded-xl border px-4 py-2 text-left", i === dayIdx ? "border-primary bg-primary/15" : "border-border bg-card")}>
            <span className="block text-[10px] uppercase tracking-widest text-muted-foreground">Day {i + 1}</span>
            <span className="text-sm font-semibold">{new Date(d.date + "T12:00:00").toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" })}</span>
          </button>
        ))}
      </div>

      <div>
        <SectionTitle kicker={day.theme}>{day.title}</SectionTitle>
        <p className="-mt-2 text-sm text-muted-foreground">
          Budget {money(day.budgetLow * 100, plan.currency)}–{money(day.budgetHigh * 100, plan.currency)} for the group
        </p>
      </div>

      <Card>
        <p className="mb-2 flex items-center gap-2 text-sm font-semibold"><Shuffle className="h-4 w-4 text-primary" /> Remix this day with AI</p>
        <div className="flex flex-wrap gap-2">
          {REMIXES.map((r) => (
            <button key={r} disabled={!!busy} onClick={() => void remix(r)} className="rounded-full border border-border px-3 py-1 text-xs disabled:opacity-40">
              {busy === r ? "Remixing…" : r}
            </button>
          ))}
        </div>
        <form onSubmit={(e) => { e.preventDefault(); if (custom.trim()) void remix(custom.trim()); }} className="mt-2 flex gap-2">
          <input value={custom} onChange={(e) => setCustom(e.target.value)} placeholder="Or say what you want…" className="min-w-0 flex-1 rounded-lg border border-input bg-background px-3 py-2 text-sm" />
          <button disabled={!!busy} className="rounded-lg bg-primary px-3 text-primary-foreground disabled:opacity-40" aria-label="Remix"><Shuffle className="h-4 w-4" /></button>
        </form>
        {err && <p role="alert" className="mt-2 text-sm text-destructive">{err}</p>}
      </Card>

      <ol className="relative space-y-3 border-l border-border pl-5">
        {day.stops.map((s, i) => (
          <li key={s.id} className="relative">
            <span className="absolute -left-[31px] top-3 flex h-5 w-5 items-center justify-center rounded-full bg-card text-xs ring-2 ring-border">{KIND_EMOJI[s.kind]}</span>
            <Card className="p-3">
              {editing === s.id ? (
                <StopEditor stop={s} onSave={(n) => { updateStops((st) => st.map((x) => (x.id === s.id ? n : x)).sort((a, b) => a.time.localeCompare(b.time))); setEditing(null); }} onCancel={() => setEditing(null)} />
              ) : (
                <>
                  <div className="flex items-start gap-2">
                    <div className="min-w-0 flex-1">
                      <p className="text-xs text-primary">{s.time} · {s.durationMins} min{s.costNote ? ` · ${s.costNote}` : ""}</p>
                      <CheckItem itemKey={`stop:${s.id}`} label={s.title} sub={s.description} className="-mx-2" />
                    </div>
                    <div className="flex flex-col gap-1 text-muted-foreground">
                      <button aria-label="Move up" disabled={i === 0} onClick={() => updateStops((st) => swap(st, i, i - 1))} className="disabled:opacity-20"><ArrowUp className="h-4 w-4" /></button>
                      <button aria-label="Move down" disabled={i === day.stops.length - 1} onClick={() => updateStops((st) => swap(st, i, i + 1))} className="disabled:opacity-20"><ArrowDown className="h-4 w-4" /></button>
                    </div>
                  </div>
                  <div className="mt-1 flex gap-3 text-xs text-muted-foreground">
                    {s.mapsQuery && <a href={mapsUrl(s.mapsQuery)} target="_blank" rel="noreferrer" className="flex items-center gap-1 hover:text-primary"><MapPin className="h-3 w-3" /> Maps</a>}
                    <button onClick={() => setEditing(s.id)} className="flex items-center gap-1 hover:text-primary"><Pencil className="h-3 w-3" /> Edit</button>
                    <button onClick={() => updateStops((st) => st.filter((x) => x.id !== s.id))} className="flex items-center gap-1 hover:text-destructive"><Trash2 className="h-3 w-3" /> Remove</button>
                  </div>
                </>
              )}
            </Card>
          </li>
        ))}
      </ol>
      <button
        onClick={() => {
          const id = newId();
          updateStops((st) => [...st, { id, time: "18:00", title: "New stop", kind: "other", description: "", durationMins: 30, mapsQuery: null, costNote: null }]);
          setEditing(id);
        }}
        className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-border py-3 text-sm text-muted-foreground hover:border-primary hover:text-primary"
      >
        <Plus className="h-4 w-4" /> Add a stop
      </button>

      <section>
        <SectionTitle kicker="Worth the detour">Sights</SectionTitle>
        <div className="grid gap-3 sm:grid-cols-2">
          {plan.sights.map((s) => (
            <Card key={s.id} className={cn(s.mustSee && "border-primary/50")}>
              {s.mustSee && <span className="text-[10px] font-semibold uppercase tracking-widest text-primary">Must see</span>}
              <CheckItem itemKey={`sight:${s.id}`} label={s.name} sub={s.why} className="-mx-2" />
              {s.tip && <p className="mt-1 text-xs text-muted-foreground">💡 {s.tip}</p>}
              <a href={mapsUrl(s.mapsQuery)} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-1 text-xs text-primary"><MapPin className="h-3 w-3" /> Open in Maps</a>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}

function StopEditor({ stop, onSave, onCancel }: { stop: Stop; onSave: (s: Stop) => void; onCancel: () => void }) {
  const [s, setS] = useState(stop);
  const cls = "w-full rounded-lg border border-input bg-background px-2 py-1.5 text-sm";
  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        <input type="time" value={s.time} onChange={(e) => setS({ ...s, time: e.target.value })} className={cn(cls, "w-28")} aria-label="Time" />
        <input value={s.title} onChange={(e) => setS({ ...s, title: e.target.value })} className={cls} aria-label="Title" />
      </div>
      <textarea value={s.description} onChange={(e) => setS({ ...s, description: e.target.value })} className={cls} rows={2} aria-label="Description" />
      <div className="flex gap-2">
        <select value={s.kind} onChange={(e) => setS({ ...s, kind: e.target.value as Stop["kind"] })} className={cls} aria-label="Type">
          {Object.entries(KIND_EMOJI).map(([k, e]) => <option key={k} value={k}>{e} {k}</option>)}
        </select>
        <input type="number" value={s.durationMins} onChange={(e) => setS({ ...s, durationMins: Number(e.target.value) })} className={cn(cls, "w-24")} aria-label="Minutes" />
      </div>
      <input value={s.mapsQuery ?? ""} placeholder="Place for Maps" onChange={(e) => setS({ ...s, mapsQuery: e.target.value || null })} className={cls} />
      <div className="flex justify-end gap-2">
        <button onClick={onCancel} className="rounded-lg px-3 py-1.5 text-sm text-muted-foreground">Cancel</button>
        <button onClick={() => onSave(s)} className="rounded-lg bg-primary px-3 py-1.5 text-sm font-semibold text-primary-foreground">Save</button>
      </div>
    </div>
  );
}

function swap<T>(arr: T[], a: number, b: number) {
  const out = [...arr];
  const x = out[a]!;
  out[a] = out[b]!;
  out[b] = x;
  return out;
}
