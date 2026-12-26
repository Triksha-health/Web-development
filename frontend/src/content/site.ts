/**
 * Facts that appear both on the page and in the data search engines and AI
 * assistants read (src/seo.ts). Keeping them in one place means the two can
 * never disagree.
 */

export interface Person {
  role: string;
  name: string;
  img: string;
  linkedin: string;
  bio: string;
}

export const PEOPLE: Person[] = [
  {
    role: "Founder & CEO",
    name: "Vemuri Yashwanth",
    img: "/img/founder-880.webp",
    linkedin: "https://www.linkedin.com/in/vemuri-yashwanth-b39189254",
    bio: "NIT Andhra Pradesh. Works on AI for predictive health; built the state-space and memory models behind the twin from scratch for long-term physiological data.",
  },
  {
    role: "Advisor",
    name: "Dr. P. Kishore Kumar",
    img: "/img/advisor-880.webp",
    linkedin: "https://www.linkedin.com/in/dr-puli-kishore-kumar-70948a48",
    bio: "Assistant Professor, NIT Andhra Pradesh. PhD from NIT Warangal in ultra-wideband radar imaging and compressive sensing.",
  },
];

export interface FaqItem {
  q: string;
  /** The answer as plain text. */
  a: string;
  /** An optional link shown after the answer. */
  link?: { to: string; label: string };
}

export const FAQS: FaqItem[] = [
  {
    q: "Can I buy Triksha today?",
    a: "Not yet. Our first hospital pilot is being planned, so that Triksha is tested with real patients before anyone pays for it. Join the waitlist and we will tell you when it is ready.",
  },
  {
    q: "Is Triksha a medical device? Can it replace my doctor?",
    a: "No to both. Triksha is in development, is not a certified medical device and is not yet cleared by CDSCO. It does not diagnose or treat any condition, and it never replaces your doctor. Its job is to help you notice early and get to the right doctor sooner.",
  },
  {
    q: "How is this different from a smartwatch?",
    a: "Smartwatches compare you with averages and describe the present. Triksha builds a model of you from your daily signals and your medical history, and watches for changes from your own normal.",
  },
  {
    q: "Who can see my health data?",
    // TODO(founder): the design asks for a two-sentence summary of the data
    // policy here. Until that wording is confirmed, this answer says only
    // what the design already states and points to the full policy.
    a: "Only you, and the family members and doctors you choose to share with.",
    link: { to: "/privacy", label: "Read the privacy policy" },
  },
];
