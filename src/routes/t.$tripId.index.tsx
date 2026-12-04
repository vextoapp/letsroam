import { loadAiKey } from "@/lib/ai-key";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import { Copy, Share2, Shuffle } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CheckItem, SectionTitle } from "@/components/CheckItem";
import { useTripCtx } from "@/lib/trip-context";
import { rebalanceRoles } from "@/lib/trips.functions";
import { tripQueryKey } from "@/lib/trip-client";
import { cn } from "@/lib/utils";
import { track } from "@/lib/lighthouse";

export const Route = createFileRoute("/t/$tripId/")({ staticData: { sitemap: false }, component: Overview });

function useCountdown(target: string) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  if (now === null) return null;
  const ms = new Date(target + "T08:00:00").getTime() - now;
  if (ms <= 0) return null;
  return { d: Math.floor(ms / 864e5), h: Math.floor(ms / 36e5) % 24, m: Math.floor(ms / 6e4) % 60, s: Math.floor(ms / 1e3) % 60 };
}

function Overview() {
  const { plan, bundle, me, op, tripId } = useTripCtx();
  const brief = bundle.trip.brief;
  const cd = useCountdown(brief.startDate);
  const [code, setCode] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  useEffect(() => setCode(localStorage.getItem(`roam:code:${tripId}`)), [tripId]);
  const rebalance = useServerFn(rebalanceRoles);
  const qc = useQueryClient();
  const [rebalancing, setRebalancing] = useState(false);
  const [err, setErr] = useState("");

  const link = typeof window !== "undefined" ? `${window.location.origin}/t/${tripId}` : "";
  const share = async () => {
    const text = `Join our trip "${plan.title}" on Roam: ${link}${code ? `\nTrip code: ${code}` : ""}`;
    if (navigator.share) {
      // Rejects when the person cancels the share sheet, so only a real share is counted.
      await navigator.share({ text }).then(
        () => track("trip_shared"),
        () => {},
      );
    } else {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      track("trip_shared");
    }
  };

  const loads = plan.roles.map((r) => r.bringList.length);
  const max = Math.max(1, ...loads);
  const fairness = loads.length ? Math.round((Math.min(...loads) / max) * 100) : 100;

  return (
    <div className="space-y-6">
      <section>
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-primary">{plan.destination}</p>
        <h1 className="trip-heading mt-1 text-5xl">{plan.title}</h1>
        <p className="mt-1 text-lg text-muted-foreground">{plan.tagline}</p>
        <p className="mt-3 text-sm">{plan.summary}</p>
        <p className="mt-2 text-xs text-muted-foreground">
          {brief.startDate} → {brief.endDate} · {brief.members.length} people · {plan.days.length} days
        </p>
      </section>

      {cd && (
        <Card className="flex justify-around text-center">
          {(["d", "h", "m", "s"] as const).map((k) => (
            <div key={k}>
              <div className="font-display text-4xl text-primary">{cd[k]}</div>
              <div className="text-[10px] uppercase tracking-widest text-muted-foreground">{{ d: "days", h: "hrs", m: "min", s: "sec" }[k]}</div>
            </div>
          ))}
        </Card>
      )}

      <Card className={bundle.trip.is_demo ? "hidden" : undefined}>
        <SectionTitle kicker="Invite the crew">Share the trip</SectionTitle>
        {code ? (
          <p className="text-sm">
            Trip code: <span className="font-display text-2xl tracking-[0.3em] text-primary">{code}</span>
          </p>
        ) : (
          <p className="text-sm text-muted-foreground">The trip code is with whoever created this trip.</p>
        )}
        <div className="mt-3 flex gap-2">
          <button onClick={share} className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">
            <Share2 className="h-4 w-4" /> {copied ? "Copied!" : "Share link + code"}
          </button>
          <button onClick={() => void navigator.clipboard.writeText(link).then(() => track("trip_shared"))} className="flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm" aria-label="Copy link">
            <Copy className="h-4 w-4" />
          </button>
        </div>
      </Card>

      {plan.polls.length > 0 && (
        <section>
          <SectionTitle kicker="Decide together">Crew votes</SectionTitle>
          <div className="space-y-3">
            {plan.polls.map((p) => {
              const votes = bundle.votes.filter((v) => v.poll_id === p.id);
              const mine = votes.find((v) => v.member === me)?.choice;
              return (
                <Card key={p.id}>
                  <h3 className="font-semibold">{p.question}</h3>
                  <div className="mt-3 grid gap-2">
                    {p.options.map((o) => {
                      const who = votes.filter((v) => v.choice === o).map((v) => v.member);
                      return (
                        <button key={o} onClick={() => op({ op: "vote", pollId: p.id, member: me, choice: o })} className={cn("relative overflow-hidden rounded-lg border p-3 text-left text-sm", mine === o ? "border-primary" : "border-border")}>
                          <span className="absolute inset-y-0 left-0 bg-primary/15 transition-all" style={{ width: `${(who.length / brief.members.length) * 100}%` }} />
                          <span className="relative flex justify-between gap-2">
                            <span>{o}</span>
                            <span className="text-xs text-muted-foreground">{who.join(", ")}</span>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </Card>
              );
            })}
          </div>
        </section>
      )}

      <section>
        <div className="flex items-end justify-between">
          <SectionTitle kicker="Who does what">Crew roles</SectionTitle>
          <button
            disabled={rebalancing}
            onClick={async () => {
              setRebalancing(true);
              setErr("");
              try {
                await rebalance({ data: { tripId, aiKey: loadAiKey() ?? undefined } });
                await qc.invalidateQueries({ queryKey: tripQueryKey(tripId) });
              } catch (e) {
                setErr(e instanceof Error ? e.message : "Couldn't rebalance.");
              }
              setRebalancing(false);
            }}
            className="mb-3 flex items-center gap-1 rounded-lg border border-border px-3 py-1.5 text-xs disabled:opacity-50"
          >
            <Shuffle className="h-3.5 w-3.5" /> {rebalancing ? "Rebalancing…" : "Rebalance"}
          </button>
        </div>
        {err && <p role="alert" className="mb-2 text-sm text-destructive">{err}</p>}
        <Card className="mb-3">
          <div className="flex items-center justify-between text-sm">
            <span>Fairness meter</span>
            <span className={cn("font-display text-xl", fairness >= 75 ? "text-primary" : "text-destructive")}>{fairness}%</span>
          </div>
          <div className="mt-2 space-y-1">
            {plan.roles.map((r) => (
              <div key={r.id} className="flex items-center gap-2 text-xs">
                <span className="w-20 truncate">{r.member}</span>
                <div className="h-2 flex-1 rounded-full bg-secondary">
                  <div className="h-full rounded-full bg-accent" style={{ width: `${(r.bringList.length / max) * 100}%` }} />
                </div>
                <span className="w-4 text-muted-foreground">{r.bringList.length}</span>
              </div>
            ))}
          </div>
        </Card>
        <div className="grid gap-3 sm:grid-cols-2">
          {plan.roles.map((r) => (
            <Card key={r.id} className={cn(r.member === me && "border-primary/60")}>
              <div className="flex items-center gap-2">
                <span className="text-3xl">{r.emoji}</span>
                <div>
                  <p className="font-semibold">{r.member}</p>
                  <p className="trip-heading text-lg text-primary">{r.role}</p>
                </div>
              </div>
              <p className="mt-2 text-sm text-muted-foreground">{r.mission}</p>
              <div className="mt-2">
                {r.bringList.map((item) => (
                  <CheckItem key={item} itemKey={`role:${r.member}:${item}`} label={item} />
                ))}
              </div>
            </Card>
          ))}
        </div>
      </section>

      <section>
        <SectionTitle kicker="Before you go">Reminders</SectionTitle>
        <Card>
          {plan.reminders.map((r) => (
            <CheckItem key={r.id} itemKey={`rem:${r.id}`} label={r.text} />
          ))}
        </Card>
      </section>
    </div>
  );
}
