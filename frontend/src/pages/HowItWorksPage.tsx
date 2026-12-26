import { Link } from "react-router-dom";
import GuidePage, { type GuideSection } from "../components/site/GuidePage";
import { HealthBookScreen, SensorPhoto, SummarySheet, TwinPicture } from "../components/site/GuideFigures";
import { guideFor } from "../content/guides";

const guide = guideFor("/how-it-works")!;

const sections: GuideSection[] = [
  {
    id: "overview",
    title: "The idea in one paragraph",
    body: (
      <>
        <p>
          Triksha learns what normal looks like for you, then notices when you start moving away
          from it. It does this in three steps: it senses you, it remembers you, and it simulates
          you.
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
        <p>
          The wristband has no screen, so there is nothing to check. It quietly reads two kinds of
          data, all day: physiological data from your body, and environmental data from the world
          around you.
        </p>
        <p>From your body, it reads five things:</p>
        <ul>
          <li>
            <strong>Heart rate:</strong> how many times your heart beats in a minute. The resting
            rate is the most useful, because exercise and stress do not hide it.
          </li>
          <li>
            <strong>Heart-rate variability:</strong> the small differences in time between one
            beat and the next. It is steadiest to compare at night.
          </li>
          <li>
            <strong>Breathing:</strong> how many breaths you take in a minute.
          </li>
          <li>
            <strong>Temperature:</strong> how far your skin temperature is from its usual level.
          </li>
          <li>
            <strong>Movement:</strong> how active you are. It also helps explain the other four: a
            fast heart on the stairs is expected, a fast heart at rest is not.
          </li>
        </ul>
        <p>From the world around you, it reads three things:</p>
        <ul>
          <li>
            <strong>Temperature:</strong> how hot or cold your surroundings are.
          </li>
          <li>
            <strong>Sound:</strong> how loud it is around you.
          </li>
          <li>
            <strong>Air quality:</strong> the air quality index (AQI) where you are.
          </li>
        </ul>
        <p>
          These help explain the readings from your body: a hot room can raise your heart rate too.
        </p>
        <p>
          <strong>Sleep and stress</strong> are not measured directly. Triksha works them out from
          the band’s readings.
        </p>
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
    figure: <TwinPicture picture="twin-step-3" alt="A figure made of dots, with a second, fainter figure beside it showing a possible future" />,
    body: (
      <>
        <p>
          The twin is a model built from your daily signals and your medical history. When
          something changes, it looks for the cause and where it could lead, then tells you in
          plain language, and why. For the idea behind it, read{" "}
          <Link to="/cardiac-digital-twin">What is a cardiac digital twin?</Link>
        </p>
        <p>
          The twin is self-adaptive. It is never fixed: every new reading and every new report
          updates it, so it keeps changing as you do.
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
          You decide who else sees it: your family, your cardiologist, or both. If you add your
          doctor to your alerts, each alert sends them a one-page PDF with the supporting signals.
          If you do not, you can still share a summary yourself.
        </p>
        <p>
          We tune Triksha to avoid false alarms. An alert you learn to ignore is worse than no
          alert at all.
        </p>
      </>
    ),
  },
  {
    id: "example",
    title: "An example, from first change to doctor",
    figure: <SummarySheet />,
    body: (
      <>
        <p>
          This follows the sample summary below. The person and the numbers are made up, to show
          how the parts are meant to fit together.
        </p>
        <ul>
          <li>
            <strong>Days 1 to 17:</strong> the twin learns this person’s usual range. Their resting
            heart rate is about 64 beats a minute.
          </li>
          <li>
            <strong>Day 18:</strong> resting heart rate moves above that range, and stays there.
            Night-time heart-rate variability and deep sleep start to fall. Breathing and
            temperature do not change.
          </li>
          <li>
            <strong>Day 24:</strong> the change has held for days, across more than one signal. The
            person and one family member get an alert.
          </li>
          <li>
            <strong>Day 25:</strong> the person shares a one-page summary with their cardiologist,
            who decides what it means and what to do.
          </li>
        </ul>
        <p>
          No single day in that month looks alarming. The pattern does, and that is what the twin
          is being built to catch.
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
            <strong>Early signal engine:</strong> being built now.
          </li>
          <li>
            <strong>Twin simulation:</strong> being built now.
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
          Only you, and the family members and doctors you choose to share with. We never sell
          personal data.
        </p>
        <p>
          The <Link to="/privacy">privacy policy</Link> explains what this website and the waitlist
          collect. The wristband, app and Health Book will have their own privacy notice, and will
          ask for your consent before collecting health data.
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
        "A wristband with no screen reads physiological data from your body, and environmental data from around you, every day.",
        "The Health Book keeps your lab reports and records as one history.",
        "A digital twin, built from both, flags changes from your own normal and shows the evidence.",
        "The sensor and Health Book exist today. We are building the early signal engine and the twin simulation now.",
      ]}
      sections={sections}
    />
  );
}
