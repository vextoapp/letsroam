import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/SiteChrome";

export const Route = createFileRoute("/privacy")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { title: "Privacy | Roam trip planner" },
      { name: "description", content: "How Roam handles your trip data: no accounts, private trip codes, and AI planning." },
      { property: "og:title", content: "Privacy | Roam" },
      { property: "og:description", content: "Plain-English privacy note for the Roam group trip planner." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { property: "og:image", content: "https://fourboysandapostles.lovable.app/og-image.png" },
      { name: "twitter:image", content: "https://fourboysandapostles.lovable.app/og-image.png" },
    ],
  }),
  component: () => (
    <LegalPage title="Privacy" updated="November 2026">
      <section><h2>Who we are</h2><p>Roam is made by <a href="https://vexto.app" target="_blank" rel="noopener" className="text-primary underline">Vexto Apps</a>, a small studio building simple, privacy-first apps. Roam has no ads and no trackers.</p></section>
      <section><h2>No accounts</h2><p>Roam doesn't ask for your name, email or password. You pick a display name inside each trip, and that's it.</p></section>
      <section><h2>What we store</h2><p>For each trip: the plan, and what the crew adds to it — ticks, votes, notes and spending. To limit abuse we keep a scrambled (hashed) version of the creator's internet address, never the address itself, plus a random id for your device.</p></section>
      <section><h2>Your AI key</h2><p>If you add your own AI key, it's saved only on your device. It's sent with each planning request straight through to the AI provider you picked, used once and never stored or logged by us.</p></section>
      <section><h2>Who can see a trip</h2><p>Only people with the trip link and its 6-character code. Anyone with both can view and edit, so share them only with your crew.</p></section>
      <section><h2>AI planning</h2><p>Your trip brief (destination, dates, crew size, preferences) is sent to an AI model to draft the plan. Don't include sensitive personal details in it.</p></section>
      <section><h2>On your device</h2><p>Trips you open are saved on your device so they work offline. Remove a trip from the home page using the bin icon, or clear your browser data.</p></section>
    </LegalPage>
  ),
});
