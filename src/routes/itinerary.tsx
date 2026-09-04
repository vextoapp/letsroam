import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Check, MapPin, Radio, Star } from "lucide-react";
import { ALL_STOPS, DAYS, TRIP, type Stop } from "@/lib/trip-data";
import { useCrew } from "@/lib/crew-context";
import { checkKey, useToggleCheck } from "@/lib/trip-state";
import { useCheckMap } from "@/components/CheckItem";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/itinerary")({
  head: () => ({
    meta: [
      { title: "Weekend Itinerary | Canberra → Twelve Apostles" },
      {
        name: "description",
        content:
          "Hour-by-hour itinerary for the Canberra to Twelve Apostles boys trip: the drive down, the big Saturday and the Great Ocean Road run home.",
      },
      { property: "og:title", content: "Weekend Itinerary | Twelve Apostles Boy Trip" },
      {
        property: "og:description",
        content: "Every stop, drive time and cook slot across Friday, Saturday and Sunday.",
      },
    ],
  }),
  component: Itinerary,
});

function useNow(live: boolean) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    if (!live) return;
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(t);
  }, [live]);
  return now;
}

function Itinerary() {
  const [live, setLive] = useState(true);
  const now = useNow(live);

  // Current stop = last stop whose start time has passed; next = the one after.
  let currentId: string | null = null;
  let nextId: string | null = null;
  if (now !== null) {
    const past = ALL_STOPS.filter((s) => new Date(s.at).getTime() <= now);
    const future = ALL_STOPS.filter((s) => new Date(s.at).getTime() > now);
    currentId = past.length ? past[past.length - 1].id : null;
    nextId = future.length ? future[0].id : null;
  }

  const tripStarted = now !== null && now >= new Date(TRIP.departISO).getTime();
  const defaultDay =
    (currentId && DAYS.find((d) => d.stops.some((s) => s.id === currentId))?.id) ?? "friday";

  return (
    <div className="space-y-5">
      <header>
        <h1 className="trip-heading text-3xl">The weekend itinerary</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Tap a stop to tick it off — everyone sees the progress along the road.
        </p>
      </header>

      <div className="flex items-center justify-between gap-3 rounded-xl border border-border bg-card px-4 py-3">
        <div className="flex items-center gap-2 text-sm">
          <Radio className={cn("h-4 w-4", live ? "text-primary" : "text-muted-foreground")} />
          <span className="font-display text-lg uppercase">Now / Next mode</span>
        </div>
        <button
          onClick={() => setLive((v) => !v)}
          className={cn(
            "rounded-full px-3 py-1.5 text-xs font-semibold uppercase tracking-wider transition-colors",
            live ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground",
          )}
        >
          {live ? "On" : "Off"}
        </button>
      </div>

      {live && !tripStarted && (
        <p className="rounded-xl border border-border bg-secondary/40 px-4 py-3 text-sm text-muted-foreground">
          The trip hasn't started yet — Now / Next lights up once you roll out of Canberra on Friday
          morning. Browse freely until then.
        </p>
      )}

      <Tabs defaultValue={defaultDay}>
        <TabsList className="grid w-full grid-cols-3">
          {DAYS.map((d) => (
            <TabsTrigger key={d.id} value={d.id} className="flex-col gap-0 py-2">
              <span className="font-display text-base uppercase leading-none">{d.label}</span>
              <span className="text-[10px] text-muted-foreground">{d.date}</span>
            </TabsTrigger>
          ))}
        </TabsList>

        {DAYS.map((day) => (
          <TabsContent key={day.id} value={day.id} className="mt-4">
            <p className="mb-3 font-display text-xl uppercase text-primary">{day.subtitle}</p>
            <ol className="relative space-y-3 border-l border-border pl-5">
              {day.stops.map((stop) => (
                <StopCard
                  key={stop.id}
                  stop={stop}
                  state={
                    live && tripStarted
                      ? stop.id === currentId
                        ? "current"
                        : stop.id === nextId
                          ? "next"
                          : "idle"
                      : "idle"
                  }
                />
              ))}
            </ol>
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}

function StopCard({ stop, state }: { stop: Stop; state: "current" | "next" | "idle" }) {
  const { me } = useCrew();
  const map = useCheckMap();
  const toggle = useToggleCheck();
  const done = map.has(checkKey("itinerary", stop.id));

  return (
    <li className="relative">
      <span
        className={cn(
          "absolute -left-[26px] top-4 flex h-3.5 w-3.5 items-center justify-center rounded-full border-2 border-background",
          done ? "bg-primary" : state === "current" ? "bg-accent" : "bg-muted",
        )}
      />
      <div
        className={cn(
          "rounded-2xl border bg-card p-4 transition-colors",
          state === "current"
            ? "border-accent shadow-[0_0_0_1px_var(--accent)]"
            : state === "next"
              ? "border-primary/50"
              : "border-border",
        )}
      >
        <div className="flex items-center gap-2">
          <span className="font-display text-base uppercase text-primary">{stop.time}</span>
          {stop.star && <Star className="h-3.5 w-3.5 fill-primary text-primary" />}
          {state === "current" && (
            <span className="rounded-full bg-accent/20 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-accent">
              Now
            </span>
          )}
          {state === "next" && (
            <span className="rounded-full bg-primary/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-primary">
              Next
            </span>
          )}
        </div>
        <h3
          className={cn(
            "mt-1 font-display text-xl uppercase leading-tight",
            done && "text-muted-foreground line-through decoration-primary/60",
          )}
        >
          {stop.title}
        </h3>
        {stop.meta && (
          <p className="mt-0.5 text-[11px] uppercase tracking-wider text-muted-foreground">
            {stop.meta}
          </p>
        )}
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{stop.body}</p>
        <div className="mt-3 flex items-center gap-2">
          <button
            onClick={() =>
              me &&
              toggle.mutate({
                listKey: "itinerary",
                itemId: stop.id,
                done: !done,
                doneBy: me.id,
              })
            }
            className={cn(
              "flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold uppercase tracking-wider transition-colors",
              done
                ? "bg-primary text-primary-foreground"
                : "bg-secondary text-muted-foreground hover:text-foreground",
            )}
          >
            <Check className="h-3.5 w-3.5" strokeWidth={3} />
            {done ? "Done" : "Mark done"}
          </button>
          {stop.maps && (
            <a
              href={stop.maps}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground transition-colors hover:text-foreground"
            >
              <MapPin className="h-3.5 w-3.5" /> Maps
            </a>
          )}
        </div>
      </div>
    </li>
  );
}
