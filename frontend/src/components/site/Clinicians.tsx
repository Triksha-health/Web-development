import type { CSSProperties } from "react";
import PilotForm from "./PilotForm";

const step = (i: number) => ({ "--i": i }) as CSSProperties;

const POINTS = [
  {
    title: "One-page summary",
    body: "A PDF with the drift, its timeline and the supporting signals. Readable in a minute, ready for the file.",
  },
  {
    title: "Evidence, not a black box",
    body: "Every alert shows which signals moved and by how much, so you can judge it for yourself.",
  },
  {
    title: "History in one place",
    body: "The patient’s Health Book brings lab reports and records from every institution together, with their consent.",
  },
  {
    title: "Built with clinicians",
    body: "Validation is led clinically, and we are working towards CDSCO clearance before making any clinical claim.",
  },
];

export default function Clinicians() {
  return (
    <section id="clinicians" className="sec theme-light">
      <div className="site-wrap flex flex-col gap-12 lg:gap-16">
        <div className="flex flex-col gap-6">
          <h2 className="h-display max-w-[14em]" data-reveal>
            For cardiologists and clinical partners
          </h2>
          <p className="lede" data-reveal style={step(1)}>
            After a cardiac event, your patient’s family is frightened and motivated. Triksha
            gives them a daily, personal signal, and gives you a clean summary instead of a
            pile of screenshots.
          </p>
        </div>

        <div className="grid items-stretch gap-x-14 gap-y-12 lg:grid-cols-[1.35fr_1fr]">
          {/* The summary itself, lying on the desk. The top half carries the
              charts and the signals; the link opens the whole page. */}
          <figure className="flex flex-col gap-4" data-reveal>
            <a
              href="/img/summary-sample-1800.webp"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Open the full sample summary (opens in a new tab)"
              className="doc-desk group relative block aspect-[4/5] overflow-hidden rounded-panel lg:aspect-auto lg:h-[clamp(620px,52vw,760px)] px-[7%] pt-[7%]"
            >
              <img
                src="/img/summary-sample-900.webp"
                srcSet="/img/summary-sample-900.webp 900w, /img/summary-sample-1800.webp 1800w"
                sizes="(min-width: 1440px) 660px, (min-width: 1024px) 48vw, 82vw"
                alt="Sample one-page Triksha cardiac drift summary, with three signal charts, a table of signals and a timeline"
                width={1800}
                height={2547}
                loading="lazy"
                className="doc-page h-auto w-full rounded-t-[10px]"
              />
              <span className="cta cta-navy absolute bottom-6 left-1/2 -translate-x-1/2 !px-5 !py-2.5 !text-[15px] shadow-[0_12px_30px_-6px_rgba(12,37,71,0.5)]">
                Open the full page
              </span>
            </a>
            <figcaption className="text-sm text-muted">
              Sample summary. Not real patient data and not a diagnosis.
            </figcaption>
          </figure>

          <dl className="flex flex-col justify-between gap-9 lg:py-3 lg:pb-12">
            {POINTS.map((p, i) => (
              <div key={p.title} className="flex flex-col gap-2" data-reveal style={step(i)}>
                <dt className="font-display text-[clamp(23px,1.9vw,28px)] font-medium leading-[1.15] tracking-[-0.025em]">
                  {p.title}
                </dt>
                <dd className="max-w-[30em] text-[17px] leading-[1.55] text-body">{p.body}</dd>
              </div>
            ))}
          </dl>
        </div>

        {/* The invitation, on its own navy panel. */}
        <div
          className="stage grid items-center gap-x-16 gap-y-10 px-[clamp(24px,5vw,80px)] py-[clamp(40px,5.5vw,84px)] text-cream lg:grid-cols-2"
          style={{ "--glow-x": "12%" } as CSSProperties}
          data-reveal
        >
          <p className="font-display text-[clamp(28px,3.1vw,46px)] font-medium leading-[1.06] tracking-[-0.034em] [text-wrap:balance]">
            We are looking for hospitals and cardiologists to join our first clinical pilot.
          </p>
          <PilotForm />
        </div>
      </div>
    </section>
  );
}
