import { Link } from "react-router-dom";
import GuidePage, { type GuideSection } from "../components/site/GuidePage";
import { SensorPhoto, SummarySheet } from "../components/site/GuideFigures";
import { guideFor } from "../content/guides";

const guide = guideFor("/for-cardiologists")!;

const sections: GuideSection[] = [
  {
    id: "why",
    title: "Why this is for you",
    body: (
      <>
        <p>
          After a cardiac event, your patient’s family is frightened and motivated. Triksha
          gives them a daily, personal signal, and gives you a clean summary instead of a pile
          of screenshots.
        </p>
      </>
    ),
  },
  {
    id: "summary",
    title: "What you receive: a one-page summary",
    figure: <SummarySheet />,
    body: (
      <>
        <p>
          When a patient shares a change with you, it arrives as a one-page PDF. It is readable
          in a minute and ready for the file. It contains:
        </p>
        <ul>
          <li>The drift itself, stated plainly.</li>
          <li>Its timeline: when it began and how it has moved.</li>
          <li>The supporting signals, with how much each one changed.</li>
        </ul>
        <p>
          The sample below uses example data. It is not real patient data and not a diagnosis.
        </p>
      </>
    ),
  },
  {
    id: "evidence",
    title: "Evidence, not a black box",
    body: (
      <>
        <p>
          Every alert shows which signals moved and by how much, so you can judge it for
          yourself. Triksha does not ask you to trust a score.
        </p>
        <p>
          The signals come from a wristband that measures heart rate, heart-rate variability,
          breathing, temperature and movement. How they are combined is described on{" "}
          <Link to="/how-it-works">How Triksha works</Link>.
        </p>
      </>
    ),
  },
  {
    id: "history",
    title: "The patient’s history in one place",
    body: (
      <>
        <p>
          The patient’s Health Book brings lab reports and records from every institution
          together, with their consent. The patient decides who sees it.
        </p>
      </>
    ),
  },
  {
    id: "claims",
    title: "What Triksha does not claim",
    body: (
      <>
        <ul>
          <li>It is not a certified medical device and is not yet cleared by CDSCO.</li>
          <li>It does not diagnose, treat or prevent any disease.</li>
          <li>It does not replace clinical judgement, a clinical test or an emergency service.</li>
        </ul>
        <p>
          Validation is led clinically, and we are working towards CDSCO clearance before making
          any clinical claim.
        </p>
      </>
    ),
  },
  {
    id: "status",
    title: "Where the work stands",
    figure: <SensorPhoto />,
    body: (
      <>
        <ul>
          <li>
            <strong>Wristband sensor, version 1:</strong> built and tested.
          </li>
          <li>
            <strong>Health Book:</strong> working.
          </li>
          <li>
            <strong>Drift detection engine and twin simulation:</strong> in development.
          </li>
          <li>
            <strong>Hospital pilot and regulatory review:</strong> next.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "pilot",
    title: "Join the first clinical pilot",
    body: (
      <>
        <p>
          We are looking for hospitals and cardiologists to join our first clinical pilot. If
          you would like to take part, or to see the summary format in detail, use the short
          form in the <Link to="/#clinicians">clinical partners section</Link> of the homepage.
        </p>
      </>
    ),
  },
];

export default function CardiologistsPage() {
  return (
    <GuidePage
      guide={guide}
      kicker="Clinical partners"
      intro="What Triksha gives a cardiologist, what it does not claim, and how to join the first pilot."
      inShort={[
        "You receive a one-page summary of a patient’s drift, with its timeline and the supporting signals.",
        "Every alert shows which signals moved and by how much.",
        "Triksha is in development and makes no clinical claim. It is not yet cleared by CDSCO.",
        "We are looking for hospitals and cardiologists for a first clinical pilot.",
      ]}
      sections={sections}
    />
  );
}
