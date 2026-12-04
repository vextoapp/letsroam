import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/SiteChrome";
import { shareTags, breadcrumb } from "@/lib/seo";

const link = "text-primary underline";

export const Route = createFileRoute("/privacy")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { title: "Privacy | Roam trip planner" },
      {
        name: "description",
        content:
          "How Roam handles your trip data: no accounts, private trip codes, what is stored in Sydney and how to delete a trip.",
      },
      { property: "og:title", content: "Privacy | Roam" },
      {
        property: "og:description",
        content: "Plain-English privacy note for the Roam group trip planner.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      ...shareTags("/privacy").meta,
    ],
    links: shareTags("/privacy").links,
    scripts: [breadcrumb("Privacy", "/privacy")],
  }),
  component: () => (
    <LegalPage title="Privacy" updated="4 December 2026">
      <section>
        <h2>Who we are</h2>
        <p>
          Roam is made by{" "}
          <a href="https://vexto.app" target="_blank" rel="noopener" className={link}>
            Vexto Apps
          </a>
          , a small studio building simple, privacy-first apps. Roam has no accounts, no ads and no
          ad tracking. This page explains what Roam keeps, where it goes and how to delete it.
        </p>
      </section>
      <section>
        <h2>No accounts</h2>
        <p>
          Roam doesn't ask for your email or a password. You pick a display name inside each trip,
          and that's it.
        </p>
      </section>
      <section>
        <h2>What we store</h2>
        <p>
          Trips are shared with your crew, so each one is saved in our database (Supabase, hosted in
          Sydney, Australia). For each trip that's the brief you filled in (where from and to,
          dates, crew names and preferences), the plan, and what the crew adds: ticks, votes, notes
          and spending.
        </p>
        <p>
          To count free AI plans we also keep a scrambled, keyed version of the creator's internet
          address (it can't be turned back into the address) and a random id for your device. For
          free AI changes we note only when each one happened.
        </p>
      </section>
      <section>
        <h2>Who can see a trip</h2>
        <p>
          Only people with the trip link and its 6-character code. Anyone with both can view, edit
          or delete the trip, so share them only with your crew.
        </p>
      </section>
      <section>
        <h2>Deleting a trip</h2>
        <p>
          Open the trip and tap <strong>Delete trip for everyone</strong>. That removes the plan and
          everything the crew added from our database straight away. The bin icon on the home page
          only removes a trip from your own device. We keep trips until someone deletes them.
        </p>
      </section>
      <section>
        <h2>One cookie</h2>
        <p>
          Roam sets a single essential cookie that remembers which trips you've unlocked with a code
          on this device, so you don't have to type it again. It's encrypted, lasts up to a year and
          isn't used for tracking.
        </p>
      </section>
      <section>
        <h2>AI planning</h2>
        <p>
          To draft a plan or remix a day, your trip brief (including crew names) is sent to an AI
          model. Free plans use Cloudflare Workers AI, which doesn't keep your brief after answering
          or use it to train models. Don't include sensitive personal details in the brief.
        </p>
      </section>
      <section>
        <h2>Your own AI key</h2>
        <p>
          If you add your own AI key, it's saved only on your device. It's sent with each planning
          request through our server straight to the AI provider you picked, and we never store or
          log it. That provider's own privacy policy covers what it does with your brief.
        </p>
      </section>
      <section>
        <h2>On your device</h2>
        <p>
          Trips you open, your display name, your device id and any AI key are saved in your browser
          so Roam works offline. Remove a trip with the bin icon, or clear this site's data in your
          browser to remove everything.
        </p>
      </section>
      <section>
        <h2>What else goes over the internet</h2>
        <ul className="list-disc space-y-2 pl-5">
          <li>
            <strong>Crash reports:</strong> if something breaks, an error report goes to Sentry so
            we can fix it. Reports contain the error and technical details like your browser, not
            your trip, and we've turned off IP addresses, cookies, click trails and screen
            recordings.
          </li>
          <li>
            <strong>Visit counts:</strong> Cloudflare Web Analytics counts page views. It sees the
            page address, where you came from, your browser, device type and country, and uses no
            cookies, no fingerprinting and no tracking across sites.
          </li>
          <li>
            <strong>Lighthouse:</strong> we count visits and a few actions (like creating or sharing
            a trip) with Lighthouse, our own cookie-free analytics. It stores no IP addresses,
            cookies or personal details, and nothing you type.
          </li>
          <li>
            <strong>Hosting, fonts and maps:</strong> Roam is hosted on Cloudflare and fonts load
            from Google Fonts. Like any website, these see your IP address and browser when they
            deliver the page. Map links open Google Maps with the place name.
          </li>
        </ul>
      </section>
      <section>
        <h2>Questions</h2>
        <p>
          Email{" "}
          <a href="mailto:vextoapp@proton.me" className={link}>
            vextoapp@proton.me
          </a>
          . If this page changes, we'll update the date at the top.
        </p>
      </section>
    </LegalPage>
  ),
});
