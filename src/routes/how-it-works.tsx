import { createFileRoute, Link } from "@tanstack/react-router";
import { BookOpen, Eye, Radio, Share2, SlidersHorizontal, UserPlus, Wallet, Route as RouteIcon, Shuffle, Compass } from "lucide-react";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { DEMO_TRIP_ID } from "@/lib/demo";
import { shareTags, breadcrumb } from "@/lib/seo";

export const Route = createFileRoute("/how-it-works")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { title: "How Roam works | From vibe to finished trip" },
      { name: "description", content: "Tell Roam the vibe, get a full group trip plan, share a code with your crew, then use it live on the road." },
      { property: "og:title", content: "How Roam works" },
      { property: "og:description", content: "From vibe to finished group trip in a few simple steps." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      ...shareTags("/how-it-works").meta,
    ],
    links: shareTags("/how-it-works").links,
    scripts: [breadcrumb("How it works", "/how-it-works")],
  }),
  component: HowPage,
});

const STEPS = [
  [SlidersHorizontal, "Tell us the vibe", "Answer a few quick cards: where you're going, dates, who's coming, budget, diet, transport and stay. Pick a vibe like Chill, Foodie or Chaos Mode and tune the pace."],
  [RouteIcon, "Get the whole plan", "In about a minute Roam drafts day-by-day stops, sights, meals with recipes, a grocery list, packing, a fun role for every mate, polls and reminders."],
  [Share2, "Share the link and code", "Every trip has a link and a 6-character code. Drop both in the group chat. No accounts, no sign-up."],
  [UserPlus, "Join and pick your name", "Friends open the link, enter the code and choose who they are. Their ticks and votes show up for everyone."],
  [Shuffle, "Edit and remix together", "Change, reorder or delete any stop. Tap Remix to have the AI rewrite a single day, or rebalance chores so it's fair."],
  [Radio, "Use it live on the road", "Live mode shows Now and Next. Running late, raining or too tired? Re-plan the rest of the day in one tap."],
  [Wallet, "Track spend and settle up", "Log what you pay as you go. Roam shows planned versus actual and who owes who, in the fewest transfers."],
  [BookOpen, "Relive the trip story", "When you're home, get a recap of stops, spending and awards for the crew."],
] as const;

function HowPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="mx-auto w-full max-w-3xl flex-1 px-5 py-12">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-primary">How it works</p>
        <h1 className="trip-heading mt-2 text-5xl">From vibe to finished trip</h1>
        <ol className="mt-10 space-y-4">
          {STEPS.map(([Icon, t, d], i) => (
            <li key={t} className="flex gap-4 rounded-xl border border-border bg-card p-5">
              <span className="trip-heading w-8 shrink-0 text-4xl text-muted-foreground/40">{i + 1}</span>
              <div>
                <h2 className="flex items-center gap-2 font-semibold"><Icon className="h-5 w-5 text-primary" /> {t}</h2>
                <p className="mt-1 text-sm text-muted-foreground">{d}</p>
              </div>
            </li>
          ))}
        </ol>
        <div className="mt-10 flex flex-wrap gap-3">
          <Link to="/new" className="inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-4 font-semibold text-primary-foreground">
            <Compass className="h-5 w-5" /> Plan a trip
          </Link>
          <Link to="/t/$tripId" params={{ tripId: DEMO_TRIP_ID }} className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-5 py-4 font-semibold hover:border-primary">
            <Eye className="h-5 w-5" /> See a sample trip
          </Link>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
