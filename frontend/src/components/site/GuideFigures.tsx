import type { CSSProperties, ReactNode } from "react";
import DriftChart, { DayScale } from "./DriftChart";
import { DAYS } from "./driftDays";

/** The pictures used in the guides. All of them also appear on the homepage. */

function Figure({ caption, children }: { caption: string; children: ReactNode }) {
  return (
    <figure className="flex flex-col gap-3">
      {children}
      <figcaption className="text-note text-muted">{caption}</figcaption>
    </figure>
  );
}

const SIZES = "(min-width: 1440px) 990px, (min-width: 1024px) 66vw, 92vw";

export function SensorPhoto() {
  return (
    <Figure caption="Sensor v1, its two boards. Designed, fabricated and assembled in-house.">
      <img
        src="/img/sensor-v1-800.webp"
        srcSet="/img/sensor-v1-800.webp 800w, /img/sensor-v1-1340.webp 1340w"
        sizes={SIZES}
        alt="Triksha’s first sensor: two green circuit boards, component side up, on a blue work mat"
        width={1340}
        height={760}
        loading="lazy"
        className="h-auto w-full rounded-panel"
      />
    </Figure>
  );
}

export function HealthBookScreen() {
  return (
    <Figure caption="The Health Book web app.">
      <div className="doc-desk overflow-hidden rounded-panel p-[5%]">
        <img
          src="/img/healthbook.webp"
          alt="Health Book web app showing a lab analysis snapshot with results and a summary"
          width={1305}
          height={640}
          loading="lazy"
          className="doc-page h-auto w-full rounded-[clamp(10px,1.2vw,18px)]"
        />
      </div>
    </Figure>
  );
}

export function TwinPicture({ picture, alt }: { picture: "twin-records" | "twin-step-3"; alt: string }) {
  return (
    <Figure caption="Digital twin, illustration.">
      <div className="stage flex justify-center px-6 py-[4%]" style={{ "--glow-x": "50%" } as CSSProperties}>
        <img
          src={`/img/${picture}.webp`}
          alt={alt}
          width={797}
          height={840}
          loading="lazy"
          className="h-auto max-h-[520px] w-auto max-w-full"
        />
      </div>
    </Figure>
  );
}

export function DriftPicture() {
  return (
    <Figure caption="An example of drift. The numbers are examples, not real patient data.">
      <div className="stage px-[clamp(18px,3.4vw,44px)] pb-7 pt-7 text-cream lg:pb-9 lg:pt-9">
        <p className="mb-9 text-note text-navy-100">Resting heart rate, beats a minute</p>
        <div className="drift-area">
          <DriftChart day={DAYS} />
          <DayScale day={DAYS} />
        </div>
      </div>
    </Figure>
  );
}

export function SummarySheet() {
  return (
    <Figure caption="Sample summary. Not real patient data and not a diagnosis.">
      <a
        href="/img/summary-sample-1800.webp"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Open the full sample summary (opens in a new tab)"
        className="doc-desk block aspect-[4/5] overflow-hidden rounded-panel px-[7%] pt-[7%] sm:aspect-[3/2]"
      >
        <img
          src="/img/summary-sample-900.webp"
          srcSet="/img/summary-sample-900.webp 900w, /img/summary-sample-1800.webp 1800w"
          sizes={SIZES}
          alt="Sample one-page Triksha cardiac drift summary, with three signal charts, a table of signals and a timeline"
          width={1800}
          height={2547}
          loading="lazy"
          className="doc-page h-auto w-full rounded-t-[10px]"
        />
      </a>
    </Figure>
  );
}
