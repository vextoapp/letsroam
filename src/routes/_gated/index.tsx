import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { AlertTriangle, ArrowRight, CheckCircle2, ExternalLink, MapPin } from "lucide-react";
import heroImg from "@/assets/twelve-apostles-hero.jpg";
import {
  BUDGET_TOTAL_HIGH,
  BUDGET_TOTAL_LOW,
  CAMPSITES,
  CREW,
  CREW_LISTS,
  GROCERIES,
  PERSONAL_PACKING,
  REMINDERS,
  TRIP,
} from "@/lib/trip-data";
import { useCrew } from "@/lib/crew-context";
import { money, useCastVote, useExpenses, useSettings, useUpdateSettings, useVotes } from "@/lib/trip-state";
import { CheckItem, ProgressBar, countDone, useCheckMap } from "@/components/CheckItem";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_gated/")({
  head: () => ({
    meta: [
      { title: "Boy Trip: Canberra → Twelve Apostles | Sep 2026" },
      {
        name: "description",
        content:
          "Live trip HQ for four brothers driving Canberra to the Twelve Apostles, 11–13 September 2026. Countdown, itinerary, halal camp menu and shared checklists.",
      },
      { property: "og:title", content: "Boy Trip: Canberra → Twelve Apostles" },
      {
        property: "og:description",
        content: "Four Brothers. One Road. Zero Regrets. The shared plan for our Great Ocean Road weekend.",
      },
    ],
  }),
  component: Dashboard,
});

function useCountdown(targetISO: string) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  if (now === null) return null;
  const diff = new Date(targetISO).getTime() - now;
  if (diff <= 0) return { done: true, days: 0, hours: 0, mins: 0, secs: 0 };
  return {
    done: false,
    days: Math.floor(diff / 86400000),
    hours: Math.floor((diff % 86400000) / 3600000),
    mins: Math.floor((diff % 3600000) / 60000),
    secs: Math.floor((diff % 60000) / 1000),
  };
}

function Dashboard() {
  const { me } = useCrew();
  const countdown = useCountdown(TRIP.departISO);
  const map = useCheckMap();
  const { data: votes } = useVotes();
  const { data: settings } = useSettings();
  const { data: expenses } = useExpenses();
  const spent = (expenses ?? []).reduce((sum, e) => sum + e.amount_cents, 0);
  const castVote = useCastVote();
  const updateSettings = useUpdateSettings();

  const myVote = votes?.find((v) => v.crew_id === me?.id)?.choice;

  const crewProgress = CREW.map((c) => {
    const gear = CREW_LISTS.find((l) => l.crewId === c.id);
    const gearItems = gear?.items ?? [];
    const gearDone = countDone(map, `gear:${c.id}`, gearItems) + (gear?.has?.length ?? 0);
    const gearTotal = gearItems.length + (gear?.has?.length ?? 0);
    const packDone = countDone(map, "packing", PERSONAL_PACKING, c.id);
    return {
      crew: c,
      done: gearDone + packDone,
      total: gearTotal + PERSONAL_PACKING.length,
    };
  });

  const groceryItems = GROCERIES.flatMap((s) => s.items);
  const groceryDone = countDone(map, "groceries", groceryItems);
  const remindersDone = countDone(
    map,
    "reminders",
    REMINDERS.map((r) => r.id),
  );

  return (
    <div className="space-y-6">
      {/* Hero */}
      <section className="relative -mx-4 -mt-5 overflow-hidden">
        <img
          src={heroImg}
          alt="The Twelve Apostles sea stacks at sunset on the Great Ocean Road"
          width={1920}
          height={1088}
          className="h-64 w-full object-cover sm:h-80"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/50 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 px-4 pb-5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-primary">
            {TRIP.dates}
          </p>
          <h1 className="trip-heading mt-1 text-4xl sm:text-5xl">
            Canberra → <span className="text-primary">Twelve Apostles</span>
          </h1>
          <p className="mt-1 font-display text-lg uppercase tracking-wide text-sand/80">
            {TRIP.tagline}
          </p>
        </div>
      </section>

      {/* Countdown */}
      <section className="rounded-2xl border border-border bg-card p-4">
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
          {countdown?.done ? "The road is on" : "Wheels roll in"}
        </p>
        {countdown?.done ? (
          <p className="mt-2 font-display text-3xl uppercase text-primary">Trip is live 🔥</p>
        ) : (
          <div className="mt-2 grid grid-cols-4 gap-2">
            {[
              ["Days", countdown?.days],
              ["Hrs", countdown?.hours],
              ["Min", countdown?.mins],
              ["Sec", countdown?.secs],
            ].map(([label, value]) => (
              <div key={label as string} className="rounded-xl bg-secondary/60 py-3 text-center">
                <div className="font-display text-3xl leading-none text-primary">
                  {value === undefined ? "–" : String(value).padStart(2, "0")}
                </div>
                <div className="mt-1 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
                  {label}
                </div>
              </div>
            ))}
          </div>
        )}
        <p className="mt-3 text-xs text-muted-foreground">
          Depart Canberra 9:10 AM, Friday 11 September 2026.
        </p>
      </section>

      {/* Booking alert */}
      {settings && !settings.booked && (
        <section className="rounded-2xl border border-destructive/50 bg-destructive/10 p-4">
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-destructive" />
            <div className="min-w-0">
              <h2 className="font-display text-xl uppercase text-foreground">
                Someone book the campsite
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Spring weekends on the Great Ocean Road book out fast. Lock it in via Parks Victoria.
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <Button asChild size="sm">
                  <a href={TRIP.parksUrl} target="_blank" rel="noreferrer">
                    Open Parks Victoria <ExternalLink className="ml-1.5 h-3.5 w-3.5" />
                  </a>
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => updateSettings.mutate({ booked: true })}
                >
                  Mark as booked
                </Button>
              </div>
            </div>
          </div>
        </section>
      )}

      {settings?.booked && (
        <section className="flex items-start gap-3 rounded-2xl border border-primary/40 bg-primary/10 p-4">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
          <div>
            <h2 className="font-display text-lg uppercase">Campsite booked</h2>
            <p className="text-sm text-muted-foreground">
              {CAMPSITES.find((c) => c.id === settings.chosen_site)?.name ??
                "Site confirmed with the boys."}
            </p>
            <button
              onClick={() => updateSettings.mutate({ booked: false })}
              className="mt-1 text-xs text-muted-foreground underline"
            >
              Undo
            </button>
          </div>
        </section>
      )}

      {/* Stats */}
      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {TRIP.stats.map((s) => (
          <div key={s.label} className="rounded-xl border border-border bg-card px-3 py-3">
            <div className="font-display text-2xl leading-none text-primary">{s.value}</div>
            <div className="mt-1 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
              {s.label}
            </div>
          </div>
        ))}
      </section>

      {/* Campsite vote */}
      <section>
        <h2 className="trip-heading text-2xl">Campsite vote</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Tap your pick. Everyone sees the tally instantly.
        </p>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {CAMPSITES.map((site) => {
            const voters = (votes ?? []).filter((v) => v.choice === site.id);
            const mine = myVote === site.id;
            return (
              <div
                key={site.id}
                className={cn(
                  "rounded-2xl border bg-card p-4 transition-colors",
                  mine ? "border-primary" : "border-border",
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
                    {site.label}
                  </span>
                  {site.recommended && (
                    <span className="rounded-full bg-primary/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-primary">
                      Recommended
                    </span>
                  )}
                </div>
                <h3 className="mt-1 font-display text-xl uppercase leading-tight">{site.name}</h3>
                <dl className="mt-2 space-y-1 text-xs text-muted-foreground">
                  <div className="flex gap-2">
                    <dt className="w-20 shrink-0 uppercase tracking-wide">Where</dt>
                    <dd>{site.location}</dd>
                  </div>
                  <div className="flex gap-2">
                    <dt className="w-20 shrink-0 uppercase tracking-wide">Vibe</dt>
                    <dd>{site.vibe}</dd>
                  </div>
                  <div className="flex gap-2">
                    <dt className="w-20 shrink-0 uppercase tracking-wide">Facilities</dt>
                    <dd>{site.facilities}</dd>
                  </div>
                  <div className="flex gap-2">
                    <dt className="w-20 shrink-0 uppercase tracking-wide">Best for</dt>
                    <dd>{site.bestFor}</dd>
                  </div>
                </dl>
                <div className="mt-3 flex min-h-7 flex-wrap items-center gap-1.5">
                  {voters.length === 0 ? (
                    <span className="text-xs text-muted-foreground">No votes yet</span>
                  ) : (
                    voters.map((v) => (
                      <span
                        key={v.crew_id}
                        className="flex h-6 items-center gap-1 rounded-full bg-primary/15 px-2 text-[11px] font-semibold text-primary"
                      >
                        {CREW.find((c) => c.id === v.crew_id)?.name ?? v.crew_id}
                      </span>
                    ))
                  )}
                </div>
                <div className="mt-3 flex gap-2">
                  <Button
                    size="sm"
                    variant={mine ? "default" : "secondary"}
                    className="flex-1"
                    onClick={() => me && castVote.mutate({ crewId: me.id, choice: site.id })}
                  >
                    {mine ? "Your pick" : "Vote this one"}
                  </Button>
                  <Button size="sm" variant="ghost" asChild>
                    <a href={site.maps} target="_blank" rel="noreferrer" aria-label="Open in Maps">
                      <MapPin className="h-4 w-4" />
                    </a>
                  </Button>
                </div>
                {!settings?.booked && (
                  <button
                    onClick={() =>
                      updateSettings.mutate({ booked: true, chosen_site: site.id })
                    }
                    className="mt-2 w-full text-center text-[11px] text-muted-foreground underline"
                  >
                    Booked this one
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Crew progress */}
      <section>
        <h2 className="trip-heading text-2xl">Crew readiness</h2>
        <div className="mt-3 space-y-3 rounded-2xl border border-border bg-card p-4">
          {crewProgress.map((p) => (
            <div key={p.crew.id}>
              <div className="mb-1 flex items-center justify-between gap-2">
                <span className="font-display text-lg uppercase">{p.crew.name}</span>
                <span className="text-[11px] uppercase tracking-wider text-muted-foreground">
                  {p.crew.tag}
                </span>
              </div>
              <ProgressBar done={p.done} total={p.total} />
            </div>
          ))}
          <div className="border-t border-border pt-3">
            <div className="mb-1 font-display text-lg uppercase">Groceries</div>
            <ProgressBar done={groceryDone} total={groceryItems.length} />
          </div>
        </div>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          <Button asChild variant="secondary">
            <Link to="/checklists">
              Open the checklists <ArrowRight className="ml-1.5 h-4 w-4" />
            </Link>
          </Button>
          <Button asChild variant="secondary">
            <Link to="/shop">
              Shop the grocery list <ArrowRight className="ml-1.5 h-4 w-4" />
            </Link>
          </Button>
        </div>
      </section>

      {/* Spend */}
      <section>
        <h2 className="trip-heading text-2xl">Money</h2>
        <div className="mt-3 rounded-2xl border border-border bg-card p-4">
          <div className="flex items-end justify-between gap-3">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                Spent so far
              </p>
              <p className="font-display text-3xl leading-none text-primary">{money(spent)}</p>
            </div>
            <p className="text-xs text-muted-foreground">
              of {money(BUDGET_TOTAL_LOW * 100)}–{money(BUDGET_TOTAL_HIGH * 100)} planned
              <br />
              {money(Math.round(spent / CREW.length))} each so far
            </p>
          </div>
          <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-secondary">
            <div
              className="h-full rounded-full bg-primary"
              style={{
                width: `${Math.min(100, (spent / (BUDGET_TOTAL_HIGH * 100)) * 100)}%`,
              }}
            />
          </div>
          <Button asChild variant="secondary" className="mt-3 w-full">
            <Link to="/budget">
              Open the budget tracker <ArrowRight className="ml-1.5 h-4 w-4" />
            </Link>
          </Button>
        </div>
      </section>

      {/* Reminders */}
      <section>
        <div className="flex items-end justify-between gap-3">
          <h2 className="trip-heading text-2xl">Before departure</h2>
          <span className="pb-1 text-xs text-muted-foreground">
            {remindersDone}/{REMINDERS.length} done
          </span>
        </div>
        <div className="mt-2 rounded-2xl border border-border bg-card p-2">
          {REMINDERS.map((r) => (
            <CheckItem key={r.id} listKey="reminders" item={r.id} label={r.text} />
          ))}
        </div>
      </section>

      {/* At a glance */}
      <section>
        <h2 className="trip-heading text-2xl">Essential intel</h2>
        <dl className="mt-2 divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
          {TRIP.glance.map(([k, v]) => (
            <div key={k} className="flex gap-3 px-4 py-2.5">
              <dt className="w-24 shrink-0 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                {k}
              </dt>
              <dd className="text-sm">{v}</dd>
            </div>
          ))}
        </dl>
      </section>

      <p className="pb-2 text-center text-xs uppercase tracking-[0.2em] text-muted-foreground">
        Trip organised with love. Now someone book the campsite.
      </p>
    </div>
  );
}
