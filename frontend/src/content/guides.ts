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
    updated: "2026-12-26",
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
      {
        q: "Are cardiac digital twins used in hospitals today?",
        a: "Mostly in research. Twins built from heart scans are being studied as a way to plan treatment, but they are not part of routine care for most patients. Twins built from everyday signals, like the one Triksha is developing, still have to be tested in clinical studies.",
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
    updated: "2026-12-26",
    faqs: [
      {
        q: "Is Triksha an emergency service?",
        a: "No. Triksha does not call an ambulance or a doctor for you, and it cannot tell you that you are safe. If you have chest pain, trouble breathing or any symptom that worries you, call 112 or go to a hospital, whatever the app says.",
      },
      {
        q: "What should I do if I get an alert?",
        a: "Read what changed and for how long, and follow the next step it suggests, which is usually to check in with your doctor. An alert is not a diagnosis. You can share a one-page summary so your doctor sees the same evidence.",
      },
      {
        q: "Does no alert mean my heart is fine?",
        a: "No. Triksha watches a small number of signals and can miss things. Keep your check-ups, tests and medicines as your doctor has advised.",
      },
      {
        q: "Can my family see everything?",
        a: "Only what you choose to share. Each person in a family account has their own twin, and decides which family members and doctors an alert can reach.",
      },
      {
        q: "Can I use Triksha today?",
        a: "Not yet. The first sensor is built and tested and the Health Book is working, but drift detection and the twin are still in development. Join the waitlist and we will email you when family plans open.",
      },
    ],
  },
  {
    path: "/for-cardiologists",
    label: "For cardiologists",
    heading: "Triksha for cardiologists and clinical partners",
    title: "Triksha for cardiologists and clinical partners",
    description:
      "What Triksha gives a cardiologist: a one-page summary of a patient’s drift with the supporting signals. Now seeking hospitals and cardiologists for a first pilot.",
    published: "2026-12-10",
    updated: "2026-12-26",
    faqs: [
      {
        q: "Is Triksha a cleared medical device?",
        a: "No. It is in development and is not yet cleared by CDSCO. It makes no clinical claim, and a summary supports your clinical judgement without replacing it.",
      },
      {
        q: "Will I have to monitor patients through Triksha?",
        a: "No. You receive a summary only when a patient chooses to share one. It is meant for review at a visit, or sooner if there are symptoms.",
      },
      {
        q: "Do I need new software to read a summary?",
        a: "No. It is a one-page PDF that can be opened on any device and added to the patient’s file.",
      },
      {
        q: "Has Triksha been clinically validated?",
        a: "Not yet. That is what the first hospital pilot is for. The figures on this website are example data and do not show how Triksha performs.",
      },
    ],
  },
];

export const guideFor = (path: string): Guide | undefined => GUIDES.find((g) => g.path === path);
