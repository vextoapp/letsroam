import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { FAQ_MORE, FAQ_SHORT } from "@/lib/site-content";
import { shareTags, faqPage, breadcrumb } from "@/lib/seo";

export const Route = createFileRoute("/faq")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { title: "FAQ | Roam group trip planner" },
      { name: "description", content: "Answers about Roam: cost, joining with a trip code, privacy, offline use, editing AI plans and more." },
      { property: "og:title", content: "Roam FAQ" },
      { property: "og:description", content: "Common questions about planning group trips with Roam." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      ...shareTags("/faq").meta,
    ],
    links: shareTags("/faq").links,
    scripts: [faqPage([...FAQ_SHORT, ...FAQ_MORE]), breadcrumb("FAQ", "/faq")],
  }),
  component: FaqPage,
});

function FaqPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="mx-auto w-full max-w-3xl flex-1 px-5 py-12">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-primary">FAQ</p>
        <h1 className="trip-heading mt-2 text-5xl">Good questions</h1>
        <Accordion type="single" collapsible className="mt-8">
          {[...FAQ_SHORT, ...FAQ_MORE].map(([q, a]) => (
            <AccordionItem key={q} value={q}>
              <AccordionTrigger className="text-left">{q}</AccordionTrigger>
              <AccordionContent className="text-muted-foreground">{a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
        <p className="mt-8 text-sm text-muted-foreground">
          More on how your data is handled in our <Link to="/privacy" className="text-primary underline">privacy note</Link>.
        </p>
      </main>
      <SiteFooter />
    </div>
  );
}
