import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Sparkles, MapPin, Trash2, ArrowRight } from "lucide-react";
import hero from "@/assets/twelve-apostles-hero.jpg";
import { forgetTrip, getSavedTrips, type SavedTrip } from "@/lib/trip-client";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Roam | AI group trip planner that plans the whole trip" },
      { name: "description", content: "Pick a vibe, add your crew, and Roam drafts the itinerary, meals, roles, packing and budget. Edit together, use it live, works offline." },
      { property: "og:title", content: "Roam | AI group trip planner" },
      { property: "og:description", content: "Pick a vibe, add your crew, and get a complete group trip plan in a minute." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Home,
});

function Home() {
  const [trips, setTrips] = useState<SavedTrip[]>([]);
  const [link, setLink] = useState("");
  const navigate = useNavigate();
  useEffect(() => setTrips(getSavedTrips()), []);

  const openLink = (e: React.FormEvent) => {
    e.preventDefault();
    const m = link.match(/\/t\/([a-z0-9]+)/i) ?? link.match(/^([a-z0-9]{6,})$/i);
    if (m) void navigate({ to: "/t/$tripId", params: { tripId: m[1]! } });
  };

  return (
    <div className="min-h-screen">
      <section className="relative overflow-hidden">
        <img src={hero} alt="Coastal road at sunset" className="absolute inset-0 h-full w-full object-cover opacity-45" />
        <div className="absolute inset-0 bg-gradient-to-b from-background/30 via-background/70 to-background" />
        <div className="relative mx-auto max-w-3xl px-5 pb-14 pt-16">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-primary">Roam</p>
          <h1 className="trip-heading mt-3 text-6xl sm:text-7xl">
            Tell us the vibe.
            <br />
            <span className="text-primary">We plan the trip.</span>
          </h1>
          <p className="mt-4 max-w-lg text-lg text-muted-foreground">
            Itinerary, meals, groceries, packing, roles for every mate and a budget — drafted in a minute, edited together, used live on the road.
          </p>
          <Link to="/new" className="mt-8 inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-4 font-semibold text-primary-foreground shadow-lg transition-transform hover:scale-[1.02]">
            <Sparkles className="h-5 w-5" /> Plan a new trip
          </Link>
        </div>
      </section>

      <div className="mx-auto max-w-3xl space-y-8 px-5 pb-16">
        <section>
          <h2 className="trip-heading text-3xl">Your trips</h2>
          {trips.length === 0 ? (
            <p className="mt-2 text-sm text-muted-foreground">Trips you plan or join on this device show up here — and keep working offline.</p>
          ) : (
            <div className="mt-3 grid gap-2">
              {trips.map((t) => (
                <div key={t.id} className="flex items-center gap-3 rounded-xl border border-border bg-card p-4">
                  <Link to="/t/$tripId" params={{ tripId: t.id }} className="min-w-0 flex-1">
                    <span className="block truncate font-semibold">{t.title}</span>
                    <span className="flex items-center gap-1 text-xs text-muted-foreground">
                      <MapPin className="h-3 w-3" /> {t.destination} · {t.start} → {t.end}
                    </span>
                  </Link>
                  <button
                    aria-label={`Remove ${t.title} from this device`}
                    onClick={() => {
                      forgetTrip(t.id);
                      setTrips(getSavedTrips());
                    }}
                    className="text-muted-foreground hover:text-destructive"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-xl border border-border bg-card p-4">
          <h2 className="trip-heading text-2xl">Got an invite?</h2>
          <form onSubmit={openLink} className="mt-2 flex gap-2">
            <input value={link} onChange={(e) => setLink(e.target.value)} placeholder="Paste the trip link" className="min-w-0 flex-1 rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none focus:border-primary" />
            <button className="rounded-lg bg-secondary px-4 text-sm font-semibold" aria-label="Open trip">
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>
        </section>

        <section className="grid gap-3 sm:grid-cols-2">
          {[
            ["🎛️", "Vibe-based planning", "Chill, Chaos Mode, Foodie… the whole plan bends to the mood."],
            ["🧑‍🚀", "Roles & fair chores", "Everyone gets a role and a fair bring-list. One tap to rebalance."],
            ["📡", "Live trip mode", "Now / Next on the road. Running late or raining? Re-plan the rest of the day."],
            ["📖", "Trip story", "A recap of stops, spend and moments when you get home."],
          ].map(([e, t, d]) => (
            <div key={t} className="rounded-xl border border-border bg-card p-4">
              <span className="text-2xl">{e}</span>
              <h3 className="trip-heading mt-2 text-xl">{t}</h3>
              <p className="text-sm text-muted-foreground">{d}</p>
            </div>
          ))}
        </section>
      </div>
    </div>
  );
}
