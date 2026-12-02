import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Compass, Route as RouteIcon, MapPin, Trash2, ArrowRight, Eye, Lock, Share2, SlidersHorizontal, Users, Radio, BookOpen, WifiOff, Wallet } from "lucide-react";
import { InstallPrompt } from "@/components/InstallPrompt";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { FAQ_SHORT as FAQ } from "@/lib/site-content";
import { DEMO_TRIP_ID } from "@/lib/demo";
import hero from "@/assets/twelve-apostles-hero.jpg";
import { forgetTrip, getSavedTrips, type SavedTrip } from "@/lib/trip-client";

export const Route = createFileRoute("/")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { title: "Roam | AI group trip planner that plans the whole trip" },
      { name: "description", content: "Pick a vibe, add your crew, and Roam drafts the itinerary, meals, roles, packing and budget. Edit together, use it live, works offline." },
      { property: "og:title", content: "Roam | AI group trip planner" },
      { property: "og:description", content: "Pick a vibe, add your crew, and get a complete group trip plan in a minute." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { property: "og:image", content: "https://fourboysandapostles.lovable.app/og-image.png" },
      { name: "twitter:image", content: "https://fourboysandapostles.lovable.app/og-image.png" },
    ],
  }),
  component: Home,
});

const STEPS = [
  [SlidersHorizontal, "Tell us the vibe", "Where, when, who's coming and how wild it should get."],
  [RouteIcon, "Get the whole plan", "Days, stops, meals, groceries, packing and roles, in about a minute."],
  [Share2, "Share & go", "Send the link and code to the crew. Tick, vote and track spend together."],
] as const;

const FEATURES = [
  [SlidersHorizontal, "Vibe-based planning", "Chill, Chaos Mode, Foodie… the whole plan bends to the mood."],
  [Users, "Roles & fair chores", "Everyone gets a role and a fair bring-list. One tap to rebalance."],
  [Radio, "Live trip mode", "Now / Next on the road. Running late or raining? Re-plan the rest of the day."],
  [Wallet, "Shared budget", "Log spends as you go and see who owes who in the fewest transfers."],
  [WifiOff, "Works offline", "Install it on your phone. No signal on the coast road? Still works."],
  [BookOpen, "Trip story", "A recap of stops, spend and awards when you get home."],
] as const;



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

  const invite = (
    <section className="rounded-xl border border-border bg-card p-4">
      <h2 className="trip-heading text-2xl">Got an invite?</h2>
      <form onSubmit={openLink} className="mt-2 flex gap-2">
        <input value={link} onChange={(e) => setLink(e.target.value)} placeholder="Paste the trip link" aria-label="Trip link" className="min-w-0 flex-1 rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none focus:border-primary" />
        <button className="rounded-lg bg-secondary px-4 text-sm font-semibold" aria-label="Open trip">
          <ArrowRight className="h-4 w-4" />
        </button>
      </form>
    </section>
  );

  return (
    <div className="min-h-screen">
      <SiteHeader showMyTrips={trips.length > 0} />

      <section className="relative overflow-hidden">
        <img src={hero} alt="Coastal road at sunset" className="absolute inset-0 h-full w-full object-cover opacity-45" />
        <div className="absolute inset-0 bg-gradient-to-b from-background/30 via-background/70 to-background" />
        <div className="relative mx-auto max-w-5xl px-5 pb-16 pt-16 sm:pt-24">
          <h1 className="trip-heading text-6xl sm:text-8xl">
            Tell us the vibe.
            <br />
            <span className="text-primary">We plan the trip.</span>
          </h1>
          <p className="mt-4 max-w-xl text-lg text-muted-foreground">
            Itinerary, meals, groceries, packing, roles for every mate and a budget. Drafted in a minute, edited together, used live on the road.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/new" className="inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-4 font-semibold text-primary-foreground shadow-lg transition-transform hover:scale-[1.02]">
              <Compass className="h-5 w-5" /> Plan a new trip
            </Link>
            <Link to="/t/$tripId" params={{ tripId: DEMO_TRIP_ID }} className="inline-flex items-center gap-2 rounded-xl border border-border bg-card/70 px-5 py-4 font-semibold backdrop-blur transition-colors hover:border-primary">
              <Eye className="h-5 w-5" /> See a sample trip
            </Link>
          </div>
          <p className="mt-4 text-sm text-muted-foreground">Free · No sign-up · No tracking · Works offline</p>
        </div>
      </section>

      <main className="mx-auto max-w-5xl space-y-20 px-5 pb-20">
        <div id="install"><InstallPrompt /></div>

        {trips.length > 0 && (
          <section id="my-trips" className="grid scroll-mt-20 gap-4 md:grid-cols-[2fr_1fr]">
            <div>
              <h2 className="trip-heading text-3xl">Your trips</h2>
              <div className="mt-3 grid gap-2">
                {trips.map((t) => (
                  <div key={t.id} className="flex items-center gap-3 rounded-xl border border-border bg-card p-4">
                    <Link to="/t/$tripId" params={{ tripId: t.id }} className="min-w-0 flex-1">
                      <span className="block truncate font-semibold">{t.title}</span>
                      <span className="flex items-center gap-1 text-xs text-muted-foreground">
                        <MapPin className="h-3 w-3" /> {t.destination} · {t.start} → {t.end}
                      </span>
                    </Link>
                    <button aria-label={`Remove ${t.title} from this device`} onClick={() => { forgetTrip(t.id); setTrips(getSavedTrips()); }} className="text-muted-foreground hover:text-destructive">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
            <div className="md:pt-12">{invite}</div>
          </section>
        )}

        <section id="how" className="scroll-mt-20">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-primary">How it works</p>
          <h2 className="trip-heading mt-2 text-4xl sm:text-5xl">Three steps to a sorted trip</h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            {STEPS.map(([Icon, t, d], i) => (
              <div key={t} className="rounded-xl border border-border bg-card p-5">
                <div className="flex items-center justify-between">
                  <Icon className="h-6 w-6 text-primary" />
                  <span className="trip-heading text-4xl text-muted-foreground/40">{i + 1}</span>
                </div>
                <h3 className="mt-3 font-semibold">{t}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{d}</p>
              </div>
            ))}
          </div>
          <div className="mt-4 flex flex-wrap gap-5">
            <Link to="/how-it-works" className="inline-flex items-center gap-1 text-sm font-semibold text-primary">Read more <ArrowRight className="h-4 w-4" /></Link>
            <Link to="/group-trip-planner" className="inline-flex items-center gap-1 text-sm font-semibold text-primary">Planning with friends? See the group trip planner <ArrowRight className="h-4 w-4" /></Link>
          </div>
        </section>

        <section id="features" className="scroll-mt-20">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-primary">Features</p>
          <h2 className="trip-heading mt-2 text-4xl sm:text-5xl">Built for the group chat, not the spreadsheet</h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map(([Icon, t, d]) => (
              <div key={t} className="rounded-xl border border-border bg-card p-5">
                <Icon className="h-6 w-6 text-primary" />
                <h3 className="trip-heading mt-3 text-2xl">{t}</h3>
                <p className="text-sm text-muted-foreground">{d}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="relative overflow-hidden rounded-2xl border border-border">
          <img src={hero} alt="" className="absolute inset-0 h-full w-full object-cover opacity-40" />
          <div className="absolute inset-0 bg-gradient-to-r from-background via-background/80 to-background/20" />
          <div className="relative max-w-md p-8">
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-primary">Sample trip</p>
            <h2 className="trip-heading mt-2 text-4xl">Four mates, the Twelve Apostles</h2>
            <p className="mt-2 text-sm text-muted-foreground">A real 3-day road trip from Canberra: itinerary, halal meals, roles and budget. Read-only, so poke around.</p>
            <Link to="/t/$tripId" params={{ tripId: DEMO_TRIP_ID }} className="mt-5 inline-flex items-center gap-2 rounded-lg bg-secondary px-4 py-2 text-sm font-semibold">
              Take a look <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>

        <section id="faq" className="scroll-mt-20 max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-primary">FAQ</p>
          <h2 className="trip-heading mt-2 text-4xl sm:text-5xl">Good questions</h2>
          <Accordion type="single" collapsible className="mt-6">
            {FAQ.map(([q, a]) => (
              <AccordionItem key={q} value={q}>
                <AccordionTrigger className="text-left">{q}</AccordionTrigger>
                <AccordionContent className="text-muted-foreground">{a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
          <Link to="/faq" className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-primary">All questions <ArrowRight className="h-4 w-4" /></Link>
          <p className="mt-6 flex items-start gap-2 text-xs text-muted-foreground">
            <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0" /> Trips are private to people with the link and code.
          </p>
        </section>

        {trips.length === 0 && <div className="max-w-md">{invite}</div>}

        <section className="rounded-2xl border border-border bg-card p-10 text-center">
          <h2 className="trip-heading text-4xl sm:text-5xl">Your next trip, planned in a minute</h2>
          <Link to="/new" className="mt-6 inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-4 font-semibold text-primary-foreground">
            <Compass className="h-5 w-5" /> Plan a new trip
          </Link>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
