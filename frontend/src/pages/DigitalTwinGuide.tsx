import { Link } from "react-router-dom";
import GuidePage, { type GuideSection } from "../components/site/GuidePage";
import { DriftPicture, TwinPicture } from "../components/site/GuideFigures";
import { guideFor } from "../content/guides";

const guide = guideFor("/cardiac-digital-twin")!;

const sections: GuideSection[] = [
  {
    id: "definition",
    title: "The short definition",
    body: (
      <>
        <p>
          A <strong>cardiac digital twin</strong> is a computer model of one person’s heart
          health, built from that person’s own data and updated as new data arrives. The word
          “twin” matters: it is a model of you, not of an average person.
        </p>
        <p>
          The idea comes from engineering. A digital twin of a machine is a model that is fed
          readings from the real machine, so engineers can see wear building up before a part
          fails. A cardiac digital twin applies the same idea to a person.
        </p>
      </>
    ),
  },
  {
    id: "kinds",
    title: "The kinds of cardiac digital twin",
    body: (
      <>
        <p>
          The term is used for more than one thing, which causes confusion. Two broad kinds are
          worth telling apart.
        </p>
        <h3>Twins built from scans</h3>
        <p>
          Research groups build detailed models of an individual heart from imaging such as MRI
          or CT. These model the heart’s shape and its electrical activity. They are studied as
          a way to plan and test treatments on the model first. Most of this work is still
          research and takes place in hospitals.
        </p>
        <h3>Twins built from everyday signals</h3>
        <p>
          The second kind does not model the heart’s shape at all. It models how a person’s
          measurable signals normally behave, day after day, and how they relate to each other
          and to that person’s medical history. Its job is to notice change over time.
        </p>
        <p>
          <strong>Triksha is building the second kind.</strong> It uses no scans, and the figure
          you see on this website is an illustration, not an image of anyone’s body.
        </p>
      </>
    ),
  },
  {
    id: "triksha",
    title: "What Triksha’s twin is made from",
    figure: <TwinPicture step={2} alt="A figure made of dots with a glowing heart, and small report pages gathering around it" />,
    body: (
      <>
        <ul>
          <li>
            <strong>Daily signals from a wristband:</strong> heart rate, heart-rate variability,
            breathing, temperature and movement.
          </li>
          <li>
            <strong>Your medical history:</strong> the lab reports and records you add to your
            Health Book.
          </li>
          <li>
            <strong>Time:</strong> the twin learns what normal looks like for you, so it can
            tell when you start moving away from it.
          </li>
        </ul>
        <p>
          The wristband is only the data layer. The intelligence is in the twin. You can read
          the three steps in detail on <Link to="/how-it-works">How Triksha works</Link>.
        </p>
      </>
    ),
  },
  {
    id: "drift",
    title: "What “drift” means",
    figure: <DriftPicture />,
    body: (
      <>
        <p>
          Drift is a slow move away from your own normal. A resting heart rate that has crept up
          over two weeks, while deep sleep has gone down, is an example of the pattern a twin is
          built to notice.
        </p>
        <p>
          A single reading rarely says much. A change that holds for days, across more than one
          signal, says more. When Triksha raises an alert, it says what changed, how long it has
          been changing, and what to do next.
        </p>
        <p>
          Drift is not a diagnosis. It is a reason to check in with a doctor, with the evidence
          already in hand.
        </p>
      </>
    ),
  },
  {
    id: "smartwatch",
    title: "How this differs from a smartwatch",
    body: (
      <>
        <p>
          Smartwatches compare you with averages and describe the present. A twin is built from
          your own daily signals and your medical history, and watches for drift away from your
          own normal.
        </p>
        <ul>
          <li>
            <strong>Reference point:</strong> a smartwatch uses population averages. A twin uses
            your own baseline.
          </li>
          <li>
            <strong>Time span:</strong> a smartwatch describes today. A twin looks at how weeks
            and months compare.
          </li>
          <li>
            <strong>Medical history:</strong> a smartwatch does not know your lab reports. A
            twin includes them.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "limits",
    title: "What a digital twin cannot do",
    body: (
      <>
        <ul>
          <li>It cannot diagnose, treat or prevent any disease.</li>
          <li>It cannot replace your doctor, a clinical test or an emergency service.</li>
          <li>It cannot promise that an event will or will not happen.</li>
          <li>
            It is only as good as the data it is given, which is why Triksha will be tested in a
            hospital pilot before anyone pays for it.
          </li>
        </ul>
        <p>
          Triksha is in development and is not yet cleared by CDSCO, India’s medical device
          regulator. We are working towards that clearance before making any clinical claim.
        </p>
      </>
    ),
  },
  {
    id: "questions",
    title: "Common questions",
    body: (
      <>
        {guide.faqs!.map((f) => (
          <div key={f.q} className="flex flex-col gap-1">
            <h3>{f.q}</h3>
            <p>{f.a}</p>
          </div>
        ))}
      </>
    ),
  },
];

export default function DigitalTwinGuide() {
  return (
    <GuidePage
      guide={guide}
      kicker="Explainer"
      intro="A plain explanation of the term, the different things it is used for, and where Triksha fits."
      inShort={[
        "A cardiac digital twin is a computer model of one person’s heart health, kept up to date with that person’s own data.",
        "Some twins are built from heart scans and are used in hospital research. Others are built from everyday signals and watch for change over time.",
        "Triksha is building the second kind, from wristband signals and your medical records.",
        "A twin does not diagnose. It helps you notice change early and reach the right doctor sooner.",
      ]}
      sections={sections}
    />
  );
}
