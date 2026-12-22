import type { CSSProperties } from "react";
import SensorStage from "./SensorStage";

const STATUS = [
  { item: "Wristband sensor, version 1", state: "Built & tested", tone: "text-status-done", line: "is-done" },
  { item: "Health Book", state: "Working", tone: "text-status-done", line: "is-done" },
  { item: "Drift detection engine", state: "In development", tone: "text-status-wip", line: "is-wip" },
  { item: "Twin simulation", state: "In development", tone: "text-status-wip", line: "is-wip" },
  { item: "Hospital pilot & regulatory review", state: "Next", tone: "text-body", line: "is-next" },
];

const step = (i: number) => ({ "--i": i }) as CSSProperties;

export default function StatusSection() {
  return (
    <section id="status" className="sec theme-light">
      <div className="site-wrap flex flex-col gap-12 lg:gap-16">
        <div className="flex flex-col gap-6">
          <h2 className="h-display" data-reveal>
            Where Triksha is today
          </h2>
          <p className="lede" data-reveal style={step(1)}>
            We would rather tell you exactly where Triksha stands than promise too much.
          </p>
        </div>

        <figure className="flex flex-col gap-4" data-reveal>
          {/* The real photo first; where the browser can, the two boards in 3D. */}
          <SensorStage />
          <figcaption className="text-sm text-muted">
            Sensor v1, its two boards. Designed, fabricated and assembled in-house.
          </figcaption>
        </figure>

        {/* The road so far, left to right (top to bottom on phones). The solid
            part of the line is what is built, the striped part is being built. */}
        <ol className="grid lg:grid-cols-5">
          {STATUS.map((s, i) => (
            <li
              key={s.item}
              data-reveal
              style={step(i)}
              className="relative flex flex-col gap-1.5 border-l-0 pb-9 pl-9 last:pb-0 lg:pb-0 lg:pl-0 lg:pr-8 lg:pt-9"
            >
              <span aria-hidden="true" className={`track-line ${s.line}`} />
              <span aria-hidden="true" className={`track-dot ${s.line}`} />
              <span className={`text-[15px] font-semibold ${s.tone}`}>{s.state}</span>
              <span className="font-display text-[clamp(20px,1.55vw,23px)] font-medium leading-[1.2] tracking-[-0.02em] [text-wrap:balance]">
                {s.item}
              </span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
