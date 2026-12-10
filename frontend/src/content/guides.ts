/**
 * The longer reading pages ("guides"). Their address, titles and dates live
 * here so the page, the list in the footer and the data for search engines
 * (src/seo.ts) all agree. The page text itself is in src/pages.
 */
import type { FaqItem } from "./site";

export interface Guide {
  path: string;
  /** Short name used in links and the footer. */
  label: string;
  /** The page heading. */
  heading: string;
  /** Browser and search result title. */
  title: string;
  /** Search result description. */
  description: string;
  /** ISO dates. Change `updated` whenever the text changes. */
  published: string;
  updated: string;
  /** Questions answered on the page, also given to search engines. */
  faqs?: FaqItem[];
}

export const GUIDES: Guide[] = [
  {
    path: "/cardiac-digital-twin",
    label: "What is a cardiac digital twin?",
    heading: "What is a cardiac digital twin?",
    title: "What is a cardiac digital twin? | Triksha",
    description:
      "A cardiac digital twin is a computer model of one person’s heart health, kept up to date with their own data. What it is, the kinds that exist, and what it cannot do.",
    published: "2026-12-10",
    updated: "2026-12-10",
    faqs: [
      {
        q: "What is a cardiac digital twin in simple words?",
        a: "It is a computer model of one person’s heart health, built from that person’s own data and updated as new data arrives. It is a model of you, not of an average person.",
      },
      {
        q: "Is a digital twin a 3D copy of my heart?",
        a: "Some research twins are: they are built from heart scans. Triksha’s twin is not. It is a model of how your daily signals and your medical history normally behave. The figure on the Triksha website is an illustration.",
      },
      {
        q: "Can a digital twin diagnose heart disease?",
        a: "No. Triksha is in development, is not a certified medical device, and does not diagnose, treat or prevent any disease. Its purpose is to help you notice change early and reach the right doctor sooner.",
      },
      {
        q: "How is a digital twin different from a smartwatch?",
        a: "Smartwatches compare you with averages and describe the present. A twin is built from your own daily signals and your medical history, and watches for drift away from your own normal.",
      },
    ],
  },
  {
    path: "/how-it-works",
    label: "How Triksha works",
    heading: "How Triksha works",
    title: "How Triksha works: wristband, Health Book and twin",
    description:
      "How Triksha works, step by step: a wristband reads daily signals, the Health Book keeps every report, and a digital twin flags drift from your own normal.",
    published: "2026-12-10",
    updated: "2026-12-10",
  },
  {
    path: "/for-cardiologists",
    label: "For cardiologists",
    heading: "Triksha for cardiologists and clinical partners",
    title: "Triksha for cardiologists and clinical partners",
    description:
      "What Triksha gives a cardiologist: a one-page summary of a patient’s drift with the supporting signals. Now seeking hospitals and cardiologists for a first pilot.",
    published: "2026-12-10",
    updated: "2026-12-10",
  },
];

export const guideFor = (path: string): Guide | undefined => GUIDES.find((g) => g.path === path);
