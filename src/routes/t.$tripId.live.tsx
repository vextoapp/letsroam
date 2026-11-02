import { loadAiKey } from "@/lib/ai-key";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { CloudRain, Clock, MapPin, Send, Trash2, Zap } from "lucide-react";
import { Card, CheckItem, SectionTitle } from "@/components/CheckItem";
import { useTripCtx } from "@/lib/trip-context";
import { reworkDay } from "@/lib/trips.functions";
import { tripQueryKey, uid } from "@/lib/trip-client";
import { KIND_EMOJI, mapsUrl } from "@/lib/plan-schema";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/t/$tripId/live")({ staticData: { sitemap: false }, component: Live });

function localNow() {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return { date: `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`, time: `${pad(d.getHours())}:${pad(d.getMinutes())}` };
}

function Live() {
  const { plan, bundle, me, op, tripId, offline } = useTripCtx();
  const [now, setNow] = useState<{ date: string; time: string } | null>(null);
  useEffect(() => {
    setNow(localNow());
    const t = setInterval(() => setNow(localNow()), 30000);
    return () => clearInterval(t);
  }, []);
  const todayIdx = now ? plan.days.findIndex((d) => d.date === now.date) : -1;
  const [pick, setPick] = useState<number | null>(null);
  const dayIdx = pick ?? (todayIdx >= 0 ? todayIdx : 0);
  const day = plan.days[dayIdx]!;
  const live = todayIdx === dayIdx;
  const done = new Set(bundle.checks.map((c) => c.item_key));
  const nowIdx = live && now ? day.stops.findLastIndex((s) => s.time <= now.time) : -1;
  const nextIdx = day.stops.findIndex((s, i) => i > nowIdx && !done.has(`stop:${s.id}`));

  const nextStop = nextIdx >= 0 ? day.stops[nextIdx] : undefined;
  const rework = useServerFn(reworkDay);
  const qc = useQueryClient();
  const [busy, setBusy] = useState<string | null>(null);
  const [err, setErr] = useState("");
  const replan = async (label: string, request: string) => {
    setBusy(label);
    setErr("");
    try {
      await rework({ data: { tripId, dayIndex: dayIdx, request, fromTime: now?.time ?? "12:00", aiKey: loadAiKey() ?? undefined } });
      await qc.invalidateQueries({ queryKey: tripQueryKey(tripId) });
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Re-plan failed.");
    }
    setBusy(null);
  };

  const [note, setNote] = useState("");

  return (
    <div className="space-y-5">
      <div className="flex gap-2 overflow-x-auto">
        {plan.days.map((d, i) => (
          <button key={d.id} onClick={() => setPick(i)} className={cn("shrink-0 rounded-full border px-3 py-1 text-xs", i === dayIdx ? "border-primary bg-primary text-primary-foreground" : "border-border")}>
            Day {i + 1}{i === todayIdx ? " · today" : ""}
          </button>
        ))}
      </div>
      <SectionTitle kicker={live ? `Live · ${now?.time}` : "Preview"}>{day.title}</SectionTitle>

      {nextStop && (
        <Card className="border-primary bg-primary/10">
          <p className="text-[10px] font-semibold uppercase tracking-widest text-primary">Up next · {nextStop.time}</p>
          <p className="trip-heading mt-1 text-3xl">{KIND_EMOJI[nextStop.kind]} {nextStop.title}</p>
          <p className="text-sm text-muted-foreground">{nextStop.description}</p>
          <div className="mt-3 flex gap-2">
            <button onClick={() => op({ op: "check", key: `stop:${nextStop.id}`, done: true, by: me })} className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">✓ We're here / done</button>
            {nextStop.mapsQuery && (
              <a href={mapsUrl(nextStop.mapsQuery)} target="_blank" rel="noreferrer" className="flex items-center gap-1 rounded-lg border border-border px-3 py-2 text-sm"><MapPin className="h-4 w-4" /> Navigate</a>
            )}
          </div>
        </Card>
      )}

      <Card>
        <p className="mb-2 text-sm font-semibold">Plans changed? Re-plan the rest of the day</p>
        <div className="grid grid-cols-3 gap-2">
          {[
            { label: "Running late", icon: Clock, req: "We're running about an hour late. Trim or reshuffle so we still hit the best bits and sleep on time." },
            { label: "It's raining", icon: CloudRain, req: "It's raining. Swap outdoor stops for good wet-weather options nearby." },
            { label: "Too tired", icon: Zap, req: "The crew is wiped out. Make the rest of the day very low effort." },
          ].map(({ label, icon: Icon, req }) => (
            <button key={label} disabled={!!busy || offline} onClick={() => void replan(label, req)} className="flex flex-col items-center gap-1 rounded-lg border border-border p-3 text-xs disabled:opacity-40">
              <Icon className="h-5 w-5 text-primary" /> {busy === label ? "Re-planning…" : label}
            </button>
          ))}
        </div>
        {offline && <p className="mt-2 text-xs text-muted-foreground">Re-planning needs signal. Everything else works offline.</p>}
        {err && <p role="alert" className="mt-2 text-sm text-destructive">{err}</p>}
      </Card>

      <ol className="space-y-1">
        {day.stops.map((s, i) => (
          <li key={s.id} className={cn("rounded-lg", i === nowIdx && "bg-secondary/60 ring-1 ring-primary/40")}>
            <div className="flex items-start gap-2 px-2">
              <span className="w-12 pt-2 text-xs text-muted-foreground">{s.time}</span>
              <CheckItem itemKey={`stop:${s.id}`} label={`${KIND_EMOJI[s.kind]} ${s.title}`} className="flex-1" />
            </div>
          </li>
        ))}
      </ol>

      <section>
        <SectionTitle kicker="Crew wall">Moments & notes</SectionTitle>
        <form onSubmit={(e) => { e.preventDefault(); if (note.trim()) { op({ op: "addNote", id: uid(), author: me, body: note.trim() }); setNote(""); } }} className="flex gap-2">
          <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Drop a moment, idea or change…" className="min-w-0 flex-1 rounded-lg border border-input bg-card px-3 py-2 text-sm" />
          <button className="rounded-lg bg-primary px-3 text-primary-foreground" aria-label="Post"><Send className="h-4 w-4" /></button>
        </form>
        <div className="mt-3 space-y-2">
          {bundle.notes.map((n) => (
            <Card key={n.id} className="p-3">
              <div className="flex items-start justify-between gap-2">
                <p className="text-sm">{n.body}</p>
                {n.author === me && <button aria-label="Delete note" onClick={() => op({ op: "deleteNote", id: n.id })} className="text-muted-foreground hover:text-destructive"><Trash2 className="h-3.5 w-3.5" /></button>}
              </div>
              <p className="mt-1 text-[11px] text-muted-foreground">{n.author} · {new Date(n.created_at).toLocaleString()}</p>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
