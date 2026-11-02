import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/SiteChrome";

export const Route = createFileRoute("/terms")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { title: "Terms of use | Roam trip planner" },
      { name: "description", content: "The short, plain terms for using Roam to plan group trips." },
      { property: "og:title", content: "Terms of use | Roam" },
      { property: "og:description", content: "Short, plain terms for the Roam group trip planner." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { property: "og:image", content: "https://fourboysandapostles.lovable.app/og-image.png" },
      { name: "twitter:image", content: "https://fourboysandapostles.lovable.app/og-image.png" },
    ],
  }),
  component: () => (
    <LegalPage title="Terms of use" updated="November 2026">
      <section><h2>Using Roam</h2><p>Roam is free to use for planning personal and group trips. Be kind, don't misuse it, and don't try to access trips that aren't yours.</p></section>
      <section><h2>AI plans are suggestions</h2><p>Plans are drafted by AI and may be wrong or out of date. Always check opening hours, bookings, prices, road and weather conditions yourself. You're responsible for your own safety and decisions.</p></section>
      <section><h2>Your content</h2><p>You own what you add. Keep your trip code private — anyone holding it can edit the trip.</p></section>
      <section><h2>Fair use</h2><p>Your first AI-planned trip is free; after that you plan with your own AI key and pay your AI provider directly for that usage under their terms. We may remove trips that break these terms.</p></section>
      <section><h2>No guarantees</h2><p>Roam is provided as is. We may change or pause features at any time.</p></section>
    </LegalPage>
  ),
});
