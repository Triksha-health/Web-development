import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import GuidePage, { type GuideSection } from "../components/site/GuidePage";
import { DriftPicture, TwinPicture } from "../components/site/GuideFigures";
import { guideFor } from "../content/guides";

const guide = guideFor("/cardiac-digital-twin")!;

function Paper({ doi, children }: { doi: string; children: ReactNode }) {
  return (
    <a href={`https://doi.org/${doi}`} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  );
}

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
        <p>
          One example: researchers built 3D models from the MRI scans of people who had survived a
          heart attack, and tested each model for dangerous heart rhythms. In that early study,
          which looked back at past patients, the models predicted later rhythm problems better
          than several measures doctors use today (
          <Paper doi="10.1038/ncomms11437">Arevalo and others, 2016</Paper>).
        </p>
        <h3>Twins built from everyday signals</h3>
        <p>
          The second kind does not model the heart’s shape at all. It models how a person’s
          measurable signals normally behave, day after day, and how they relate to each other
          and to that person’s medical history. Its job is to notice change over time.
        </p>
        <p>
          <strong>Triksha is building the second kind.</strong> It uses no scans, and the figure
          you see on this website is not an image of anyone’s body.
        </p>
      </>
    ),
  },
  {
    id: "own-normal",
    title: "Why your own normal matters",
    body: (
      <>
        <p>
          “Normal” covers a wide range. A study of 92,457 adults in the United States who wore a
          heart rate tracker found that one person’s normal daily resting heart rate can differ
          from another’s by as much as 70 beats a minute. The same person’s, over time, was much
          steadier (<Paper doi="10.1371/journal.pone.0227709">Quer and others, 2020</Paper>).
        </p>
        <p>
          So a reading can sit inside the normal range for everyone and still be unusual for you.
          Comparing you with yourself is the only way to see that. It is why a twin starts by
          learning your baseline.
        </p>
        <p>
          The same study is a caution too. One in five people had at least one week in which their
          resting heart rate moved by 10 beats or more. Change is common, and it does not mean
          illness by itself.
        </p>
      </>
    ),
  },
  {
    id: "triksha",
    title: "What Triksha’s twin is made from",
    figure: <TwinPicture picture="twin-records" alt="A human figure with a glowing heart, and small report pages gathering around it" />,
    body: (
      <>
        <ul>
          <li>
            <strong>Daily signals from your body:</strong> heart rate, heart-rate variability,
            breathing, skin temperature and movement, read by a wristband. Triksha works out your
            sleep and stress from the band’s readings.
          </li>
          <li>
            <strong>Daily signals from around you:</strong> temperature, sound and air quality,
            read by the same wristband.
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
          The twin is self-adaptive. It is never fixed: every new reading and every new report
          updates it, so it keeps changing as you do.
        </p>
        <p>
          The wristband is only the data layer. The intelligence is in the twin. You can read
          the three steps in detail on <Link to="/how-it-works">How Triksha works</Link>.
        </p>
      </>
    ),
  },
  {
    id: "early-signal",
    title: "What an “early signal” means",
    figure: <DriftPicture />,
    body: (
      <>
        <p>
          An early signal is a slow move away from your own normal. A resting heart rate that has crept up
          over two weeks, while deep sleep has gone down, is an example of the pattern a twin is
          built to notice.
        </p>
        <p>
          A single reading rarely says much. A change that holds for days, across more than one
          signal, says more. When Triksha raises an alert, it says what changed, how long it has
          been changing, and what to do next.
        </p>
        <p>
          An early signal is not a diagnosis. It is a reason to check in with a doctor, with the evidence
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
          your own daily signals and your medical history, and watches for changes from your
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
          Triksha is not a certified medical device and is not yet cleared by CDSCO, India’s
          medical device regulator. We are working towards that clearance before making any clinical claim.
        </p>
      </>
    ),
  },
  {
    id: "reading",
    title: "Research to read",
    body: (
      <>
        <p>
          These papers are by independent researchers. None of them is about Triksha, and none of
          them tested it.
        </p>
        <ul>
          <li>
            Corral-Acero and others, <Paper doi="10.1093/eurheartj/ehaa159">The “Digital Twin” to enable the vision of precision cardiology</Paper>,
            European Heart Journal, 2020. A review of the idea and its open problems.
          </li>
          <li>
            Arevalo and others, <Paper doi="10.1038/ncomms11437">Arrhythmia risk stratification of patients after myocardial infarction using personalized heart models</Paper>,
            Nature Communications, 2016. An early study of twins built from MRI scans.
          </li>
          <li>
            Quer and others, <Paper doi="10.1371/journal.pone.0227709">Inter- and intraindividual variability in daily resting heart rate</Paper>,
            PLoS One, 2020. How much a normal heart rate differs from person to person.
          </li>
        </ul>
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
