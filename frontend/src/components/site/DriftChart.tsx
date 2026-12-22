import { useId, useRef, type CSSProperties, type PointerEvent } from "react";
import { ALERT_DAY, DAYS, DRIFT_START, USUAL, bpmOn, driftOnDay } from "./driftDays";

/**
 * Thirty example nights of resting heart rate: a dot for each night, the trend
 * through them, and the range that is normal for this person. The trend leaves
 * the range slowly, and the twin warns only once it has stayed out for days.
 *
 * Example numbers, like the rest of the panel. Not patient data.
 */
const NORMAL = [60, 64];
const TICKS = [60, 64, 68, 72];
const LOW = 57.5;
const HIGH = 73;
const DAY_TICKS = [1, 5, 10, 15, 20, 25, 30];

// Real nights scatter around the trend. Night 12 even lands outside normal by
// itself, and nothing happens: one odd night is not a drift.
const SCATTER = [
  0.4, -0.8, 1.1, 0.2, -1.3, -0.5, 0.9, 1.4, -0.2, -1.0, 0.6, 2.7, 0.3, -0.9, 0.7,
  -0.6, 0.5, -1.1, 1.2, 0.1, -0.8, 1.0, -0.4, 0.9, -1.2, 0.6, 1.3, -0.7, 0.4, -0.3,
];
const trendOn = (day: number) => USUAL + 5 * driftOnDay(day) + 0.28 * Math.sin(day * 0.75);

// Drawn on a 1000 by 1000 board and stretched to the panel; strokes keep their width.
const x = (day: number) => ((day - 1) / (DAYS - 1)) * 1000;
const y = (bpm: number) => ((HIGH - bpm) / (HIGH - LOW)) * 1000;
const pct = (n: number) => `${(n / 10).toFixed(3)}%`;

const NIGHTS = SCATTER.map((s, i) => ({ day: i + 1, x: x(i + 1), y: y(trendOn(i + 1) + s) }));

/** A smooth curve through one point a day (Catmull-Rom, written as beziers). */
const TREND = (() => {
  const pts = NIGHTS.map((n) => [n.x, y(trendOn(n.day))]);
  let d = `M${pts[0][0]} ${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[Math.max(0, i - 1)];
    const b = pts[i];
    const c = pts[i + 1];
    const e = pts[Math.min(pts.length - 1, i + 2)];
    d += ` C${(b[0] + (c[0] - a[0]) / 6).toFixed(1)} ${(b[1] + (c[1] - a[1]) / 6).toFixed(1)}`;
    d += ` ${(c[0] - (e[0] - b[0]) / 6).toFixed(1)} ${(c[1] - (e[1] - b[1]) / 6).toFixed(1)}`;
    d += ` ${c[0].toFixed(1)} ${c[1].toFixed(1)}`;
  }
  return d;
})();
const RAW = NIGHTS.map((n, i) => `${i ? "L" : "M"}${n.x.toFixed(1)} ${n.y.toFixed(1)}`).join(" ");
const dot = (n: { x: number; y: number }) => `M${n.x.toFixed(1)} ${n.y.toFixed(1)}h0`;

interface Props {
  day: number;
  /** Dragging or clicking on the chart itself picks a day. Leave out for a still chart. */
  onPick?: (day: number) => void;
}

export default function DriftChart({ day, onPick }: Props) {
  const id = useId().replace(/:/g, "");
  const plot = useRef<HTMLDivElement>(null);
  const alerted = day >= ALERT_DAY;
  const at = x(day);
  const top = y(trendOn(day));

  const pick = (e: PointerEvent<HTMLDivElement>) => {
    const r = plot.current?.getBoundingClientRect();
    if (!r) return;
    const f = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
    onPick?.(1 + Math.round(f * (DAYS - 1)));
  };

  return (
    <div
      ref={plot}
      className={`drift-plot ${onPick ? "" : "is-still"}`}
      onPointerDown={(e) => {
        if (!onPick || e.button !== 0) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        pick(e);
      }}
      onPointerMove={(e) => {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) pick(e);
      }}
    >
      {/* scale */}
      {TICKS.map((t) => (
        <span key={t} aria-hidden="true" className="drift-grid" style={{ top: pct(y(t)) }}>
          <span>{t}</span>
        </span>
      ))}

      {/* this person's normal range */}
      <span
        aria-hidden="true"
        className="drift-band"
        style={{ top: pct(y(NORMAL[1])), height: pct(y(NORMAL[0]) - y(NORMAL[1])) }}
      />

      <svg
        viewBox="0 0 1000 1000"
        preserveAspectRatio="none"
        className="absolute inset-0 h-full w-full overflow-visible"
        role="img"
        aria-label="Chart of 30 example nights of resting heart rate. It stays inside a normal range of 60 to 64 beats a minute for 16 days, then climbs to 67 by day 30. The twin warns on day 24."
      >
        {/* nights still to come */}
        <g stroke="#8ebdf2" strokeOpacity="0.2" strokeWidth="5" strokeLinecap="round">
          {NIGHTS.filter((n) => n.day > day).map((n) => (
            <path key={n.day} d={dot(n)} vectorEffect="non-scaling-stroke" />
          ))}
        </g>
      </svg>

      {/* everything up to the day shown, uncovered from the left */}
      <div aria-hidden="true" className="drift-past" style={{ "--rest": pct(1000 - at) } as CSSProperties}>
        <svg viewBox="0 0 1000 1000" preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible">
          <defs>
            {/* blue while steady, warming to amber as the trend leaves normal */}
            <linearGradient id={`${id}s`} gradientUnits="userSpaceOnUse" x1={x(DRIFT_START)} x2={x(DRIFT_START + 6)} y1="0" y2="0">
              <stop offset="0" stopColor="#a9d0fa" />
              <stop offset="1" stopColor="#ffb866" />
            </linearGradient>
            <linearGradient id={`${id}f`} gradientUnits="userSpaceOnUse" x1="0" x2="0" y1={y(67.5)} y2={y(NORMAL[1])}>
              <stop offset="0" stopColor="#ffb866" stopOpacity="0.42" />
              <stop offset="1" stopColor="#ffb866" stopOpacity="0.04" />
            </linearGradient>
            <clipPath id={`${id}c`}>
              <rect x="0" y="0" width="1000" height={y(NORMAL[1])} />
            </clipPath>
          </defs>
          {/* how far above normal the trend has gone */}
          <path d={`${TREND} L1000 1000 L0 1000 Z`} fill={`url(#${id}f)`} clipPath={`url(#${id}c)`} />
          {/* the raw nights, joined lightly */}
          <path d={RAW} fill="none" stroke={`url(#${id}s)`} strokeOpacity="0.26" strokeWidth="1.25" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
          <g stroke={`url(#${id}s)`} strokeOpacity="0.75" strokeWidth="5" strokeLinecap="round">
            {NIGHTS.map((n) => (
              <path key={n.day} d={dot(n)} vectorEffect="non-scaling-stroke" />
            ))}
          </g>
          <path d={TREND} fill="none" stroke={`url(#${id}s)`} strokeWidth="3" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
        </svg>
      </div>

      <span className="drift-normal" style={{ top: pct(y(NORMAL[0])) }}>
        Your normal
      </span>

      {/* the day the twin warns */}
      <span aria-hidden="true" className={`drift-warn ${alerted ? "is-on" : ""}`} style={{ left: pct(x(ALERT_DAY)) }}>
        <span>Day {ALERT_DAY}: twin warns</span>
      </span>

      {/* the day shown */}
      <span aria-hidden="true" className="drift-now" style={{ left: pct(at), top: pct(top) }} />
      <span
        aria-hidden="true"
        className={`drift-dot ${day > DRIFT_START + 3 ? "is-warm" : ""}`}
        style={{ left: pct(at), top: pct(top) }}
      />
      <span
        aria-hidden="true"
        className="drift-read"
        style={{ left: pct(at), top: pct(top), "--shift": pct(-at) } as CSSProperties}
      >
        <strong>{bpmOn(day)}</strong> bpm
      </span>
    </div>
  );
}

/** Day labels under the slider, each centred on its day. */
export function DayScale({ day }: { day: number }) {
  return (
    <div aria-hidden="true" className="drift-days">
      {DAY_TICKS.map((d) => (
        <span key={d} className={d === day ? "is-now" : ""} style={{ left: pct(x(d)) }}>
          {d === 1 || d === DAYS ? `Day ${d}` : d}
        </span>
      ))}
    </div>
  );
}
