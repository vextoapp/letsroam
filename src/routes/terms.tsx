import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/SiteChrome";

export const Route = createFileRoute("/terms")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { title: "Terms of use | Roam trip planner" },
      {
        name: "description",
        content: "The short, plain terms for using Roam to plan group trips.",
      },
      { property: "og:title", content: "Terms of use | Roam" },
      {
        property: "og:description",
        content: "Short, plain terms for the Roam group trip planner.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { property: "og:image", content: "https://fourboysandapostles.lovable.app/og-image.png" },
      { name: "twitter:image", content: "https://fourboysandapostles.lovable.app/og-image.png" },
    ],
  }),
  component: () => (
    <LegalPage title="Terms of use" updated="2 December 2026">
      <section>
        <h2>Using Roam</h2>
        <p>
          Roam is free to use for planning personal and group trips. Be kind, don't misuse it, and
          don't try to open trips that aren't yours.
        </p>
      </section>
      <section>
        <h2>AI plans are suggestions</h2>
        <p>
          Plans are drafted by AI and may be wrong or out of date. Always check opening hours,
          bookings, prices, road and weather conditions yourself. You're responsible for your own
          safety and decisions.
        </p>
      </section>
      <section>
        <h2>Your content</h2>
        <p>
          You own what you add. Keep your trip code private: anyone holding it can edit or delete
          the trip. Don't put sensitive personal details in a trip.
        </p>
      </section>
      <section>
        <h2>Free planning and your own key</h2>
        <p>
          Your first AI-planned trip is free, and each trip gets some free AI changes a day while
          Roam's shared daily allowance lasts. After that you plan with your own AI key and pay your
          AI provider directly for that usage, under their terms.
        </p>
      </section>
      <section>
        <h2>Fair use</h2>
        <p>We may limit use or remove trips that break these terms or put the service at risk.</p>
      </section>
      <section>
        <h2>No guarantees</h2>
        <p>
          Roam is provided as is, without warranties. We may change or pause features at any time,
          and we're not liable for losses from using it, to the extent the law allows. Nothing here
          limits your rights under Australian Consumer Law.
        </p>
      </section>
      <section>
        <h2>Changes and questions</h2>
        <p>
          If these terms change, we'll update the date at the top. Questions? Email{" "}
          <a href="mailto:vextoapp@proton.me" className="text-primary underline">
            vextoapp@proton.me
          </a>
          .
        </p>
      </section>
    </LegalPage>
  ),
});
