export const SITE_URL = "https://roam.vexto.app";
const OG_IMAGE = `${SITE_URL}/og-image.jpg`;

/** Canonical link plus og:url and share image for a public page. */
export function shareTags(path: string) {
  const url = SITE_URL + path;
  return {
    meta: [
      { property: "og:url", content: url },
      { property: "og:image", content: OG_IMAGE },
      { name: "twitter:image", content: OG_IMAGE },
    ],
    links: [{ rel: "canonical", href: url }],
  };
}

const PUBLISHER = {
  "@type": "Organization",
  name: "VextoApps",
  url: "https://vexto.app",
  sameAs: ["https://vexto.app"],
};

/** JSON-LD script for a route's head(). */
export function jsonLd(data: Record<string, unknown>) {
  return {
    type: "application/ld+json",
    children: JSON.stringify({ "@context": "https://schema.org", ...data }),
  };
}

export function breadcrumb(name: string, path: string) {
  return jsonLd({
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Roam", item: `${SITE_URL}/` },
      { "@type": "ListItem", position: 2, name, item: SITE_URL + path },
    ],
  });
}

export const webApplication = jsonLd({
  "@type": "WebApplication",
  name: "Roam",
  url: `${SITE_URL}/`,
  description:
    "AI group trip planner. Pick a vibe, add your crew, and Roam drafts the itinerary, meals, roles, packing and budget. Edit together, use it live, works offline.",
  applicationCategory: "TravelApplication",
  operatingSystem: "Any",
  isAccessibleForFree: true,
  offers: { "@type": "Offer", price: "0", priceCurrency: "AUD" },
  image: OG_IMAGE,
  publisher: PUBLISHER,
});

export function faqPage(items: ReadonlyArray<readonly [string, string]>) {
  return jsonLd({
    "@type": "FAQPage",
    mainEntity: items.map(([q, a]) => ({
      "@type": "Question",
      name: q,
      acceptedAnswer: { "@type": "Answer", text: a },
    })),
  });
}
