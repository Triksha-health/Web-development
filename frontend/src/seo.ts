import { useEffect } from "react";
import { FAQS, PEOPLE } from "./content/site";
import { GUIDES, guideFor } from "./content/guides";

/**
 * Per-page titles, descriptions and structured data. Used twice:
 *  - at build time by scripts/prerender.mjs, to write real <head> tags
 *    into the static HTML that crawlers and link previews read;
 *  - in the browser by usePageMeta, to keep the tab title right as
 *    the visitor moves between pages.
 */
export const SITE_URL = "https://trikshahealth.com";

export interface PageMeta {
  title: string;
  description: string;
}

export const PAGE_META: Record<string, PageMeta> = {
  "/": {
    title: "Triksha: a digital twin for your heart health",
    description:
      "Triksha is a self-adaptive digital twin for heart health. A wristband reads your body every day and flags early changes from your own normal. In development. Join the waitlist.",
  },
  "/privacy": {
    title: "Privacy policy | Triksha",
    description:
      "What the Triksha website and waitlist collect, why, how long it is kept, who handles it, and how to have your data corrected or deleted. No tracking cookies.",
  },
  "/terms": {
    title: "Terms of use | Triksha",
    description:
      "The terms for using the Triksha website and joining the waitlist: what is an example, what the waitlist means, and why nothing here is medical advice.",
  },
};

// The longer reading pages bring their own titles (src/content/guides.ts).
for (const g of GUIDES) PAGE_META[g.path] = { title: g.title, description: g.description };

/** Routes written out as static HTML at build time. */
export const PRERENDER_ROUTES = Object.keys(PAGE_META);

export function usePageMeta(path: keyof typeof PAGE_META | string): void {
  useEffect(() => {
    const meta = PAGE_META[path];
    if (!meta) return;
    document.title = meta.title;
    document
      .querySelector<HTMLMetaElement>('meta[name="description"]')
      ?.setAttribute("content", meta.description);
    document
      .querySelector<HTMLLinkElement>('link[rel="canonical"]')
      ?.setAttribute("href", SITE_URL + (path === "/" ? "/" : path));
  }, [path]);
}

/**
 * Structured data (schema.org, JSON-LD) for one page: who Triksha is, who is
 * behind it, and the questions the page answers. Search engines and AI
 * assistants read this to state facts about the company correctly.
 *
 * Every value here is also visible on the site. Nothing is claimed here that
 * a visitor cannot read on the page.
 */
export function structuredData(route: string): object | null {
  const meta = PAGE_META[route];
  if (!meta) return null;
  const url = SITE_URL + (route === "/" ? "/" : route);
  const id = (name: string) => `${SITE_URL}/#${name}`;
  const personId = (name: string) => id(name.toLowerCase().replace(/[^a-z]+/g, "-").replace(/^-|-$/g, ""));
  const [founder, advisor] = PEOPLE;

  const organization = {
    "@type": "Organization",
    "@id": id("organization"),
    name: "Triksha",
    legalName: "VTY Triksha Health Tech Pvt Ltd",
    url: SITE_URL + "/",
    logo: { "@type": "ImageObject", url: `${SITE_URL}/apple-touch-icon.png` },
    image: `${SITE_URL}/og-image.jpg?v=3`,
    description:
      "Triksha is building a self-adaptive digital twin for heart health: a wristband that reads the body every day, a Health Book that keeps every report, and a model that flags early changes from a person’s own normal. In development; not a certified medical device.",
    address: { "@type": "PostalAddress", addressLocality: "Hyderabad", addressRegion: "Telangana", postalCode: "500072", addressCountry: "IN" },
    foundingDate: "2024-11-04",
    // Official profiles on other sites.
    sameAs: ["https://www.linkedin.com/company/triksha", "https://www.crunchbase.com/organization/triksha"],
    // The full founder entry is only on the homepage, where the founder is
    // shown. Other pages name the founder without pointing at a missing entry.
    founder:
      route === "/"
        ? { "@id": personId(founder.name) }
        : { "@type": "Person", name: founder.name, sameAs: [founder.linkedin] },
  };

  const website = {
    "@type": "WebSite",
    "@id": id("website"),
    url: SITE_URL + "/",
    name: "Triksha",
    inLanguage: "en-IN",
    publisher: { "@id": id("organization") },
  };

  const page = {
    "@type": "WebPage",
    "@id": `${url}#webpage`,
    url,
    name: meta.title,
    description: meta.description,
    inLanguage: "en-IN",
    isPartOf: { "@id": id("website") },
    about: { "@id": id("organization") },
  };

  const graph: object[] = [organization, website, page];

  if (route === "/") {
    graph.push(
      {
        "@type": "Person",
        "@id": personId(founder.name),
        name: founder.name,
        jobTitle: founder.role,
        description: founder.bio,
        image: SITE_URL + founder.img,
        sameAs: [founder.linkedin],
        worksFor: { "@id": id("organization") },
      },
      {
        "@type": "Person",
        "@id": personId(advisor.name),
        name: advisor.name,
        honorificPrefix: "Dr.",
        jobTitle: "Assistant Professor",
        description: `Advisor to Triksha. ${advisor.bio}`,
        image: SITE_URL + advisor.img,
        sameAs: [advisor.linkedin],
        affiliation: { "@type": "CollegeOrUniversity", name: "National Institute of Technology Andhra Pradesh" },
      },
      {
        "@type": "FAQPage",
        "@id": `${url}#faq`,
        isPartOf: { "@id": `${url}#webpage` },
        mainEntity: FAQS.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a },
        })),
      }
    );
  }

  const guide = guideFor(route);
  if (guide) {
    graph.push(
      {
        "@type": "Article",
        "@id": `${url}#article`,
        headline: guide.heading,
        description: guide.description,
        // Google wants a full date-time with a time zone, not a bare date.
        datePublished: `${guide.published}T09:00:00+05:30`,
        dateModified: `${guide.updated}T09:00:00+05:30`,
        inLanguage: "en-IN",
        image: `${SITE_URL}/og-image.jpg?v=3`,
        author: { "@id": id("organization") },
        publisher: { "@id": id("organization") },
        mainEntityOfPage: { "@id": `${url}#webpage` },
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${url}#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL + "/" },
          { "@type": "ListItem", position: 2, name: guide.label, item: url },
        ],
      }
    );
    if (guide.faqs) {
      graph.push({
        "@type": "FAQPage",
        "@id": `${url}#faq`,
        isPartOf: { "@id": `${url}#webpage` },
        mainEntity: guide.faqs.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a },
        })),
      });
    }
  }

  return { "@context": "https://schema.org", "@graph": graph };
}
