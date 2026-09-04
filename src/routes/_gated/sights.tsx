import { createFileRoute } from "@tanstack/react-router";
import { Camera, MapPin, Star } from "lucide-react";
import { SCENIC_TIP, SIGHTS_BONUS, SIGHTS_TOP, type Sight } from "@/lib/trip-data";
import { useCrew } from "@/lib/crew-context";
import { checkKey, useToggleCheck } from "@/lib/trip-state";
import { useCheckMap } from "@/components/CheckItem";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_gated/sights")({
  head: () => ({
    meta: [
      { title: "Sightseeing Guide | Twelve Apostles & Great Ocean Road" },
      {
        name: "description",
        content:
          "Field guide to the Twelve Apostles, Gibson Steps, Loch Ard Gorge, The Grotto, London Arch and the Kennett River koalas.",
      },
      { property: "og:title", content: "Sightseeing Guide | Great Ocean Road" },
      {
        property: "og:description",
        content: "The non-negotiables and the if-you-have-time stops, with maps links and timings.",
      },
    ],
  }),
  component: Sights,
});

function Sights() {
  return (
    <div className="space-y-6">
      <header>
        <h1 className="trip-heading text-3xl">Sightseeing guide</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Tick them off as you bag them. Every card opens in Google Maps.
        </p>
      </header>

      <section>
        <h2 className="flex items-center gap-2 trip-heading text-2xl">
          <Star className="h-4 w-4 fill-primary text-primary" /> The non-negotiables
        </h2>
        <div className="mt-3 space-y-3">
          {SIGHTS_TOP.map((s) => (
            <SightCard key={s.id} sight={s} />
          ))}
        </div>
      </section>

      <section>
        <h2 className="trip-heading text-2xl">If you have time</h2>
        <div className="mt-3 space-y-3">
          {SIGHTS_BONUS.map((s) => (
            <SightCard key={s.id} sight={s} />
          ))}
        </div>
      </section>

      <section className="flex items-start gap-3 rounded-2xl border border-accent/40 bg-accent/10 p-4">
        <Camera className="mt-0.5 h-5 w-5 shrink-0 text-accent" />
        <div>
          <h2 className="font-display text-lg uppercase">Scenic drive tip</h2>
          <p className="text-sm text-muted-foreground">{SCENIC_TIP}</p>
        </div>
      </section>
    </div>
  );
}

function SightCard({ sight }: { sight: Sight }) {
  const { me } = useCrew();
  const map = useCheckMap();
  const toggle = useToggleCheck();
  const done = map.has(checkKey("sights", sight.id));

  return (
    <article
      className={cn(
        "rounded-2xl border bg-card p-4 transition-colors",
        done ? "border-primary/50" : "border-border",
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3
            className={cn(
              "font-display text-xl uppercase leading-tight",
              done && "text-muted-foreground line-through decoration-primary/60",
            )}
          >
            {sight.name}
          </h3>
          <p className="mt-0.5 text-[11px] uppercase tracking-wider text-muted-foreground">
            {sight.badge} · {sight.duration}
          </p>
        </div>
        <button
          onClick={() =>
            me && toggle.mutate({ listKey: "sights", itemId: sight.id, done: !done, doneBy: me.id })
          }
          className={cn(
            "shrink-0 rounded-full px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider transition-colors",
            done
              ? "bg-primary text-primary-foreground"
              : "bg-secondary text-muted-foreground hover:text-foreground",
          )}
        >
          {done ? "Seen ✓" : "Seen it"}
        </button>
      </div>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{sight.body}</p>
      <a
        href={sight.maps}
        target="_blank"
        rel="noreferrer"
        className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground transition-colors hover:text-foreground"
      >
        <MapPin className="h-3.5 w-3.5" /> Open in Maps
      </a>
    </article>
  );
}
