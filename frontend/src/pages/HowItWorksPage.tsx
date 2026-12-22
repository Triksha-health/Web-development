import { Link } from "react-router-dom";
import GuidePage, { type GuideSection } from "../components/site/GuidePage";
import { HealthBookScreen, SensorPhoto, TwinPicture } from "../components/site/GuideFigures";
import { guideFor } from "../content/guides";

const guide = guideFor("/how-it-works")!;

const sections: GuideSection[] = [
  {
    id: "overview",
    title: "The idea in one paragraph",
    body: (
      <>
        <p>
          Fitness wearables count steps and beats. Triksha learns what normal looks like for
          you, then notices when you start moving away from it. It does this in three steps: it
          senses you, it remembers you, and it simulates you.
        </p>
      </>
    ),
  },
  {
    id: "senses",
    title: "Step 1. A wristband reads you every day",
    figure: <SensorPhoto />,
    body: (
      <>
        <p>The wristband measures five things, quietly, all day:</p>
        <ul>
          <li>Heart rate</li>
          <li>Heart-rate variability</li>
          <li>Breathing</li>
          <li>Temperature</li>
          <li>Movement</li>
        </ul>
        <p>
          The band is only the data layer. It collects; it does not judge. The first version of
          the sensor has been designed, fabricated and assembled in-house, and tested.
        </p>
      </>
    ),
  },
  {
    id: "remembers",
    title: "Step 2. Your Health Book keeps every report",
    figure: <HealthBookScreen />,
    body: (
      <>
        <p>
          You upload your lab reports and medical records once. Triksha reads them, organises
          them, and gives you one health history.
        </p>
        <ul>
          <li>Reports from different hospitals and labs sit in one place.</li>
          <li>You can hand that history to any doctor in a tap.</li>
          <li>The twin uses it as context, so daily signals are read against your own history.</li>
        </ul>
      </>
    ),
  },
  {
    id: "simulates",
    title: "Step 3. The twin warns you, with the evidence",
    figure: <TwinPicture step={3} alt="A figure made of dots, with a second, fainter figure beside it showing a possible future" />,
    body: (
      <>
        <p>
          The twin is a model built from your daily signals and your medical history. When
          something drifts, it looks for the cause and where it could lead, then tells you in
          plain language, and why. For the idea behind it, read{" "}
          <Link to="/cardiac-digital-twin">What is a cardiac digital twin?</Link>
        </p>
      </>
    ),
  },
  {
    id: "alerts",
    title: "What an alert contains",
    body: (
      <>
        <p>Every alert says three things:</p>
        <ol>
          <li>What changed.</li>
          <li>How long it has been changing.</li>
          <li>What to do next.</li>
        </ol>
        <p>
          You decide who else sees it: your family, your cardiologist, or both. For a doctor,
          the same change can be shared as a one-page summary with the supporting signals.
        </p>
        <p>
          We tune Triksha to avoid false alarms. An alert you learn to ignore is worse than no
          alert at all.
        </p>
      </>
    ),
  },
  {
    id: "families",
    title: "How it works for a family",
    body: (
      <>
        <ul>
          <li>One family account.</li>
          <li>Each person gets their own twin, built from their own data.</li>
          <li>An alert can reach the family members that person chooses.</li>
        </ul>
      </>
    ),
  },
  {
    id: "status",
    title: "What is built, and what is not yet",
    body: (
      <>
        <p>We would rather tell you exactly where Triksha stands than promise too much.</p>
        <ul>
          <li>
            <strong>Wristband sensor, version 1:</strong> built and tested.
          </li>
          <li>
            <strong>Health Book:</strong> working.
          </li>
          <li>
            <strong>Drift detection engine:</strong> in development.
          </li>
          <li>
            <strong>Twin simulation:</strong> in development.
          </li>
          <li>
            <strong>Hospital pilot and regulatory review:</strong> next.
          </li>
        </ul>
        <p>
          Triksha cannot be bought today. Our first hospital pilot is being planned, so that it is
          tested with real patients before anyone pays for it.
        </p>
      </>
    ),
  },
  {
    id: "privacy",
    title: "Who sees your data",
    body: (
      <>
        <p>
          Only you, and the family members and doctors you choose to share with. The details are
          in the <Link to="/privacy">privacy policy</Link>.
        </p>
      </>
    ),
  },
];

export default function HowItWorksPage() {
  return (
    <GuidePage
      guide={guide}
      kicker="Product"
      intro="The three parts of Triksha, what each one does, and what is built today."
      inShort={[
        "A wristband reads heart rate, heart-rate variability, breathing, temperature and movement every day.",
        "The Health Book keeps your lab reports and records as one history.",
        "A digital twin, built from both, flags drift from your own normal and shows the evidence.",
        "The sensor and Health Book exist today. Drift detection and the twin simulation are in development.",
      ]}
      sections={sections}
    />
  );
}
