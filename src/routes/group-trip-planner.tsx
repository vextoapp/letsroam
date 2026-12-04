import { createFileRoute, Link } from "@tanstack/react-router";
import { Compass, Eye, Users, Route as RouteIcon, UtensilsCrossed, Wallet, Radio, WifiOff, Vote, KeyRound } from "lucide-react";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { DEMO_TRIP_ID } from "@/lib/demo";
import { shareTags, breadcrumb } from "@/lib/seo";

const TITLE = "Group trip planner | Plan a trip with friends | Roam";
const DESC = "Roam is a free group trip planner: pick a vibe, add your crew and get an itinerary, meals, roles, packing and a shared budget. No accounts, works offline.";

export const Route = createFileRoute("/group-trip-planner")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { property: "og:title", content: "Group trip planner | Roam" },
      { property: "og:description", content: "Plan a trip with friends: one shared plan, fair roles, shared budget, works offline." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      ...shareTags("/group-trip-planner").meta,
    ],
    links: shareTags("/group-trip-planner").links,
    scripts: [breadcrumb("Group trip planner", "/group-trip-planner")],
  }),
  component: Page,
});

const POINTS = [
  [Users, "Everyone in one plan", "Share a link and a 6-character code. Friends join, pick their name and see the same plan. No accounts or app store needed."],
  [RouteIcon, "A full itinerary in a minute", "Tell Roam where, when, who's coming and the vibe. It drafts days and stops; edit, reorder or remix any day."],
  [UtensilsCrossed, "Meals, groceries and packing", "Meal ideas, a shared grocery list and packing lists the whole crew can tick off together."],
  [Vote, "Roles and fair chores", "Everyone gets a role and a fair bring-list. Rebalance in one tap if someone drops out."],
  [Wallet, "Shared budget and settle-up", "Log spends as you go and see who owes who with the fewest transfers."],
  [Radio, "Live trip mode", "Now / Next on the road. Running late or raining? Re-plan the rest of the day."],
  [WifiOff, "Works offline", "Install Roam on your phone, open the trip once, and it keeps working without signal. Changes sync when you're back online."],
  [KeyRound, "Private by design", "No sign-up and no ad tracking. Only people with the link and code can open your trip."],
] as const;

function Page() {
  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main className="mx-auto max-w-5xl space-y-16 px-5 py-14">
        <section>
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-primary">Group trip planner</p>
          <h1 className="trip-heading mt-2 text-5xl sm:text-7xl">Plan a trip with friends, without the group-chat chaos</h1>
          <p className="mt-4 max-w-2xl text-lg text-muted-foreground">
            Roam turns "where are we going?" into one shared plan: itinerary, meals, roles, packing and budget, drafted by AI, edited together, used live on the road.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/new" className="inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-4 font-semibold text-primary-foreground"><Compass className="h-5 w-5" /> Plan a group trip</Link>
            <Link to="/t/$tripId" params={{ tripId: DEMO_TRIP_ID }} className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-5 py-4 font-semibold hover:border-primary"><Eye className="h-5 w-5" /> See a sample trip</Link>
          </div>
        </section>

        <section>
          <h2 className="trip-heading text-4xl">How group planning works in Roam</h2>
          <ol className="mt-4 list-decimal space-y-2 pl-5 text-muted-foreground">
            <li>One person sets the destination, dates, crew and vibe.</li>
            <li>Roam drafts the whole trip in about a minute.</li>
            <li>Share the link and code, and everyone ticks, votes, adds notes and logs spends.</li>
            <li>On the trip, live mode shows what's now and next; afterwards, a trip story recaps it.</li>
          </ol>
        </section>

        <section>
          <h2 className="trip-heading text-4xl">What makes it a good fit for groups</h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {POINTS.map(([Icon, t, d]) => (
              <div key={t} className="rounded-xl border border-border bg-card p-5">
                <Icon className="h-6 w-6 text-primary" />
                <h3 className="mt-3 font-semibold">{t}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{d}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-border bg-card p-8">
          <h2 className="trip-heading text-3xl">Is it free?</h2>
          <p className="mt-2 text-muted-foreground">Your first AI-planned trip is free. After that, add your own AI key in Settings. Joining a trip, editing and the sample trip are always free. AI plans are a first draft, so double-check bookings and conditions.</p>
          <Link to="/faq" className="mt-4 inline-block text-sm font-semibold text-primary">More questions →</Link>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
