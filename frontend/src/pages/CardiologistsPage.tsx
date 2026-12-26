import type { CSSProperties } from "react";
import { Link } from "react-router-dom";
import GuidePage, { type GuideSection } from "../components/site/GuidePage";
import { SensorPhoto, SummarySheet } from "../components/site/GuideFigures";
import PilotForm from "../components/site/PilotForm";
import { guideFor } from "../content/guides";

const guide = guideFor("/for-cardiologists")!;

/** The rows of the sample summary, as text (public/img/summary-sample-1800.webp). */
const SAMPLE = [
  ["Resting heart rate", "64 bpm", "69 bpm", "+5 bpm"],
  ["Heart-rate variability (RMSSD, night)", "42 ms", "34 ms", "−19%"],
  ["Deep sleep", "78 min", "56 min", "−22 min"],
  ["Breathing rate (night)", "15.1 /min", "15.3 /min", "+0.2 /min"],
  ["Skin temperature (deviation)", "0.0 °C", "+0.1 °C", "+0.1 °C"],
  ["Daily steps", "6,800", "4,100", "−40%"],
];

function SampleTable() {
  return (
    <figure className="flex flex-col gap-3">
      <div className="panel px-[clamp(16px,3vw,36px)] py-3">
        <table className="w-full border-collapse text-left text-[14px] leading-[1.35] min-[400px]:text-note sm:text-[16px]">
          <thead>
            <tr className="align-bottom text-muted sm:text-note">
              <th scope="col" className="py-3 pr-3 sm:pr-4 font-normal">Signal</th>
              <th scope="col" className="py-3 pr-3 sm:pr-4 text-right font-normal [text-wrap:balance]">Usual (days 1 to&nbsp;17)</th>
              <th scope="col" className="py-3 pr-3 sm:pr-4 text-right font-normal">Last 14 days</th>
              <th scope="col" className="py-3 text-right font-normal">Change</th>
            </tr>
          </thead>
          <tbody>
            {SAMPLE.map(([signal, usual, recent, change]) => (
              <tr key={signal} className="border-t border-line text-body">
                <th scope="row" className="py-3 pr-3 sm:pr-4 font-medium text-ink-900">{signal}</th>
                <td className="min-[375px]:whitespace-nowrap py-3 pr-3 sm:pr-4 text-right tabular-nums">{usual}</td>
                <td className="min-[375px]:whitespace-nowrap py-3 pr-3 sm:pr-4 text-right tabular-nums">{recent}</td>
                <td className="min-[375px]:whitespace-nowrap py-3 text-right font-medium tabular-nums text-ink-900">{change}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <figcaption className="text-note text-muted">
        The signals in the sample summary. Example data, not a real patient and not a diagnosis.
      </figcaption>
    </figure>
  );
}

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
          When a patient shares a change with you, it arrives as a one-page PDF. If they have
          added you to their alerts, each alert brings you one. It is readable in a minute and
          ready for the file. It contains:
        </p>
        <ul>
          <li>The change itself, stated plainly.</li>
          <li>Its timeline: when it began and how it has moved.</li>
          <li>The supporting signals, with how much each one changed.</li>
          <li>Context: wear time, relevant history and how many lab reports are on file.</li>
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
    figure: <SampleTable />,
    body: (
      <>
        <p>
          Every alert shows which signals moved and by how much, so you can judge it for
          yourself. Triksha does not ask you to trust a score.
        </p>
        <p>
          The signals come from a wristband that measures heart rate, heart-rate variability,
          breathing, skin temperature and movement. It also reads the temperature, sound and air
          quality around the patient. Sleep and stress are worked out from the band’s readings,
          not measured directly. Each reading is explained on{" "}
          <Link to="/how-it-works">How Triksha works</Link>.
        </p>
        <p>
          Each signal is compared with the patient’s own earlier readings, not with a population
          range. Signals that did not change are listed too, because they matter as much when you
          are judging the pattern.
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
        <p>
          Nothing reaches you unless the patient shares it or adds you to their alerts. Triksha is
          not a monitoring service: a summary is information for a visit, not an emergency call. Patients are
          told to call 112 in an emergency.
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
            <strong>Early signal engine and twin simulation:</strong> being built now.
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
          We are looking for hospitals and cardiologists to join our first clinical pilot. It is
          still being planned, so partners who join now can help shape it. These are the questions
          we would like to work through with you:
        </p>
        <ul>
          <li>Which patients would benefit most from being followed between visits?</li>
          <li>Which changes would you want to hear about, and which would only add noise?</li>
          <li>Does the one-page summary fit the way you work? What is missing from it?</li>
          <li>How should the results be measured, so that they are useful to other clinicians?</li>
        </ul>
        <p>
          Before any patient takes part, a pilot needs approval from the hospital’s ethics
          committee, informed consent from each patient and a written agreement between us.
        </p>
      </>
    ),
    figure: (
      <div
        className="stage flex flex-col gap-8 px-[clamp(24px,4.4vw,60px)] py-[clamp(36px,4.4vw,60px)] text-cream"
        style={{ "--glow-x": "12%" } as CSSProperties}
      >
        <p className="font-display text-subheading">
          Tell us about your hospital or practice.
        </p>
        <PilotForm />
      </div>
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
        "You receive a one-page summary of what changed for a patient, with its timeline and the supporting signals.",
        "Every alert shows which signals moved and by how much.",
        "Triksha is not a certified medical device and makes no clinical claim. It is not yet cleared by CDSCO.",
        "We are looking for hospitals and cardiologists for a first clinical pilot.",
      ]}
      sections={sections}
    />
  );
}
