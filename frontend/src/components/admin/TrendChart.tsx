import { useState } from "react";

export interface TrendDay {
  day: string;
  visitors: number;
  views: number;
}

const W = 1000;
const H = 260;
const PAD = 8; // room above the highest point so the line is never clipped

const SERIES = [
  { key: "visitors" as const, name: "Visitors", color: "var(--a-blue)" },
  { key: "views" as const, name: "Page views", color: "var(--a-amber)" },
];

const dayLabel = (day: string, long = false) =>
  new Date(`${day}T00:00:00`).toLocaleDateString("en-IN", long ? { weekday: "short", day: "numeric", month: "short" } : { day: "numeric", month: "short" });

/** A round number at or above `max` that divides cleanly into four steps. */
function niceTop(max: number): number {
  if (max <= 4) return 4;
  const raw = max / 4;
  const mag = Math.pow(10, Math.floor(Math.log10(raw)));
  const n = raw / mag;
  const step = ([1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].find((s) => s >= n) ?? 10) * mag;
  return Math.max(1, Math.ceil(step)) * 4;
}

/** A smooth line through the points that never dips below or overshoots them. */
function smoothPath(pts: [number, number][]): string {
  if (pts.length === 1) return `M0,${pts[0][1]}L${W},${pts[0][1]}`;
  const n = pts.length;
  const dx: number[] = [];
  const slope: number[] = [];
  for (let i = 0; i < n - 1; i++) {
    dx.push(pts[i + 1][0] - pts[i][0]);
    slope.push((pts[i + 1][1] - pts[i][1]) / dx[i]);
  }
  const tan: number[] = [slope[0]];
  for (let i = 1; i < n - 1; i++) tan.push(slope[i - 1] * slope[i] <= 0 ? 0 : (slope[i - 1] + slope[i]) / 2);
  tan.push(slope[n - 2]);
  for (let i = 0; i < n - 1; i++) {
    if (slope[i] === 0) {
      tan[i] = 0;
      tan[i + 1] = 0;
      continue;
    }
    const a = tan[i] / slope[i];
    const b = tan[i + 1] / slope[i];
    const s = a * a + b * b;
    if (s > 9) {
      const t = 3 / Math.sqrt(s);
      tan[i] = t * a * slope[i];
      tan[i + 1] = t * b * slope[i];
    }
  }
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 0; i < n - 1; i++) {
    const h = dx[i] / 3;
    d += `C${pts[i][0] + h},${pts[i][1] + tan[i] * h} ${pts[i + 1][0] - h},${pts[i + 1][1] - tan[i + 1] * h} ${pts[i + 1][0]},${pts[i + 1][1]}`;
  }
  return d;
}

/**
 * Visitors and page views per day, as two lines on one scale. Move the
 * pointer over the chart, or focus it and use the arrow keys, to read a day.
 */
export default function TrendChart({ daily }: { daily: TrendDay[] }) {
  const [active, setActive] = useState<number | null>(null);
  const n = daily.length;
  const top = niceTop(Math.max(0, ...daily.map((d) => d.views)));
  const x = (i: number) => (n === 1 ? W / 2 : (i / (n - 1)) * W);
  const y = (v: number) => H - (v / top) * (H - PAD);
  const line = (key: "visitors" | "views") => smoothPath(daily.map((d, i) => [x(i), y(d[key])]));
  const visitorsLine = line("visitors");
  const ticks = [1, 0.75, 0.5, 0.25, 0].map((f) => top * f);
  const marks = n <= 2 ? [0, n - 1] : [0, Math.floor((n - 1) / 2), n - 1];
  const shown = active === null ? null : daily[active];
  const leftPct = active === null ? 0 : (x(active) / W) * 100;

  const pick = (clientX: number, el: HTMLElement) => {
    const box = el.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (clientX - box.left) / box.width));
    setActive(Math.round(ratio * (n - 1)));
  };
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    setActive((a) => Math.min(n - 1, Math.max(0, (a ?? n - 1) + (e.key === "ArrowLeft" ? -1 : 1))));
  };

  return (
    <div className="flex flex-col gap-4">
      <ul className="flex flex-wrap gap-x-6 gap-y-2" aria-label="Lines in this chart">
        {SERIES.map((s) => (
          <li key={s.key} className="flex items-center gap-2 text-sm text-[color:var(--a-soft)]">
            <span aria-hidden="true" className="h-[3px] w-5 rounded-full" style={{ background: s.color }} />
            {s.name}
          </li>
        ))}
      </ul>

      <div className="flex gap-3">
        <div className="a-mono relative h-[260px] w-8 flex-none text-[11px] text-[color:var(--a-mute)]" aria-hidden="true">
          {ticks.map((t) => (
            <span key={t} className="absolute right-0 -translate-y-1/2 leading-none" style={{ top: `${(y(t) / H) * 100}%` }}>
              {t.toLocaleString("en-IN")}
            </span>
          ))}
        </div>

        <div
          className="relative h-[260px] flex-1 cursor-crosshair touch-pan-y rounded-md focus:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--a-sky)]"
          tabIndex={0}
          role="group"
          aria-label="Visitors and page views per day. Use the left and right arrow keys to read each day."
          onPointerMove={(e) => pick(e.clientX, e.currentTarget)}
          onPointerDown={(e) => pick(e.clientX, e.currentTarget)}
          onPointerLeave={() => setActive(null)}
          onBlur={() => setActive(null)}
          onKeyDown={onKey}
        >
          <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible" aria-hidden="true">
            <defs>
              <linearGradient id="trend-fill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#4E93DE" stopOpacity="0.42" />
                <stop offset="100%" stopColor="#4E93DE" stopOpacity="0" />
              </linearGradient>
            </defs>
            {ticks.map((t) => (
              <line key={t} x1="0" x2={W} y1={y(t)} y2={y(t)} stroke="rgba(255,255,255,0.08)" strokeWidth="1" vectorEffect="non-scaling-stroke" strokeDasharray={t === 0 ? undefined : "3 5"} />
            ))}
            <path d={`${visitorsLine}L${W},${H}L0,${H}Z`} fill="url(#trend-fill)" />
            <path d={line("views")} fill="none" stroke="var(--a-amber)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
            <path d={visitorsLine} fill="none" stroke="var(--a-blue)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
          </svg>

          {shown && (
            <>
              <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 w-px bg-white/30" style={{ left: `${leftPct}%` }} />
              {SERIES.map((s) => (
                <span
                  key={s.key}
                  aria-hidden="true"
                  className="pointer-events-none absolute h-[11px] w-[11px] -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-[#0b1d3a]"
                  style={{ left: `${leftPct}%`, top: `${(y(shown[s.key]) / H) * 100}%`, background: s.color }}
                />
              ))}
              <div
                className="glass-panel pointer-events-none absolute top-2 z-10 flex min-w-[168px] flex-col gap-2 !rounded-xl px-3.5 py-3"
                style={leftPct > 58 ? { right: `calc(${100 - leftPct}% + 14px)` } : { left: `calc(${leftPct}% + 14px)` }}
              >
                <span className="a-kicker">{dayLabel(shown.day, true)}</span>
                {SERIES.map((s) => (
                  <span key={s.key} className="flex items-center justify-between gap-5 text-sm">
                    <span className="flex items-center gap-2 text-[color:var(--a-soft)]">
                      <span aria-hidden="true" className="h-2 w-2 rounded-full" style={{ background: s.color }} />
                      {s.name}
                    </span>
                    <span className="font-display text-[15px] font-semibold tabular-nums text-[color:var(--a-text)]">{shown[s.key].toLocaleString("en-IN")}</span>
                  </span>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      <div className="a-mono flex justify-between pl-11 text-[11px] text-[color:var(--a-mute)]" aria-hidden="true">
        {marks.map((m, i) => (
          <span key={i}>{daily[m] ? dayLabel(daily[m].day) : ""}</span>
        ))}
      </div>

      <p className="sr-only" aria-live="polite">
        {shown ? `${dayLabel(shown.day, true)}: ${shown.visitors} visitors, ${shown.views} page views` : ""}
      </p>
      <table className="sr-only">
        <caption>Visitors and page views per day</caption>
        <thead>
          <tr>
            <th>Day</th>
            <th>Visitors</th>
            <th>Page views</th>
          </tr>
        </thead>
        <tbody>
          {daily.map((d) => (
            <tr key={d.day}>
              <td>{dayLabel(d.day)}</td>
              <td>{d.visitors}</td>
              <td>{d.views}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
