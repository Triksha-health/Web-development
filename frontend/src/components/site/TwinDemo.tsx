import { useEffect, useRef, useState, type ReactNode } from "react";

/**
 * "What an alert looks like": an interactive illustration.
 * Dragging the slider walks through 30 example days: the signals sit
 * inside the person's normal, start to drift, and the alert appears on
 * the day Triksha would warn. Day 30 matches the approved static design,
 * and is what the page shows before any script runs.
 *
 * All numbers are made up for illustration. Nothing here is patient data
 * or a claim about how the finished engine performs.
 */
const DAYS = 30;
const DRIFT_START = 16; // last day inside normal
const ALERT_DAY = 24; // day the twin would warn

/** How far the example signals have drifted on a given day, 0 to 1. */
export const driftOnDay = (day: number) => Math.min(1, Math.max(0, (day - DRIFT_START) / (DAYS - DRIFT_START)));
const drift = driftOnDay;

// Chart geometry (SVG units, stretched to the width of the panel)
const CW = 320;
const CH = 170;
const BASE_Y = 126; // centre of the "your normal" band
const BAND_HALF = 20;
const xOf = (day: number) => ((day - 1) / (DAYS - 1)) * CW;
// A little day-to-day movement so the line reads as a signal, not a ruler.
const jitter = (day: number) => Math.sin(day * 2.3) * 3.4 + Math.cos(day * 1.1) * 2.2;
const yOf = (day: number) => BASE_Y - drift(day) * 92 + jitter(day);
const linePath = (from: number, to: number) => {
  let d = "";
  for (let day = from; day <= to; day++) {
    d += `${day === from ? "M" : "L"}${xOf(day).toFixed(1)} ${yOf(day).toFixed(1)} `;
  }
  return d.trim();
};

function prefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

interface TwinDemoProps {
  /** Called whenever the day shown changes (slider, replay or autoplay). */
  onDayChange?: (day: number) => void;
  /** The heart that answers the slider; fills the left half of the panel. */
  twinSlot?: ReactNode;
}

export default function TwinDemo({ onDayChange, twinSlot }: TwinDemoProps) {
  const [day, setDay] = useState(DAYS);
  const [playing, setPlaying] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);
  const timer = useRef<number>();
  const autoPlayed = useRef(false);

  const stop = () => {
    window.clearInterval(timer.current);
    setPlaying(false);
  };

  const play = () => {
    window.clearInterval(timer.current);
    if (prefersReducedMotion()) {
      setDay(1);
      return;
    }
    setPlaying(true);
    setDay(1);
    timer.current = window.setInterval(() => {
      setDay((d) => {
        if (d >= DAYS) {
          window.clearInterval(timer.current);
          setPlaying(false);
          return DAYS;
        }
        return d + 1;
      });
    }, 170);
  };

  // Play the 30 days once, the first time the card is properly on screen.
  useEffect(() => {
    const el = cardRef.current;
    if (!el || prefersReducedMotion()) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !autoPlayed.current) {
          autoPlayed.current = true;
          obs.disconnect();
          play();
        }
      },
      { threshold: 0.6 }
    );
    obs.observe(el);
    return () => {
      obs.disconnect();
      window.clearInterval(timer.current);
    };
  }, []);

  useEffect(() => {
    onDayChange?.(day);
  }, [day, onDayChange]);

  const p = drift(day);
  const driftDays = Math.max(0, day - DRIFT_START);
  const stress = Math.round(38 * p);
  const rhr = Math.round(5 * p);
  const alerted = day >= ALERT_DAY;
  const watching = day > DRIFT_START && !alerted;

  const headline = alerted
    ? "Your heart is working harder than your normal."
    : watching
      ? "Something small is shifting. Your twin is watching it."
      : "Your heart is steady, inside your normal.";

  const stressText =
    stress > 0 ? `+${stress}% over ${driftDays} ${driftDays === 1 ? "day" : "days"}` : "Within your normal";
  const sleepText = p >= 0.5 ? "Less deep sleep" : p > 0.12 ? "Slightly less deep sleep" : "Within your normal";
  const rhrText = rhr > 0 ? `+${rhr} bpm` : "Within your normal";

  const rows = [
    { label: "Stress markers", value: stressText, moved: stress > 0 },
    { label: "Sleep pattern", value: sleepText, moved: p > 0.12 },
    { label: "Resting heart rate", value: rhrText, moved: rhr > 0 },
  ];

  return (
    <div ref={cardRef} className="stage" style={{ "--glow-x": "26%" } as React.CSSProperties}>
      <div className="grid lg:grid-cols-[1fr_1fr]">
        {/* The heart. It changes colour and pace as the days go by. */}
        <div className="relative h-[300px] sm:h-[360px] lg:h-auto lg:min-h-[500px]">{twinSlot}</div>

        <div className="relative flex flex-col justify-center gap-7 px-[clamp(22px,3.6vw,56px)] pb-6 pt-2 lg:py-12 lg:pl-0">
          <div className="flex flex-col gap-3" aria-live="polite">
            <p className="text-[15px] font-medium text-navy-100">You, 38. Day {day} of 30.</p>
            <p className="min-h-[2.1em] max-w-[17em] font-display text-[clamp(28px,3vw,44px)] font-medium leading-[1.05] tracking-[-0.032em] text-cream [text-wrap:balance]">
              {headline}
            </p>
          </div>

          <dl className="flex flex-col">
            {rows.map((r) => (
              <div
                key={r.label}
                className="flex items-baseline justify-between gap-4 border-t border-white/10 py-4"
              >
                <dt className="text-navy-100">{r.label}</dt>
                <dd
                  className={`text-right font-display text-[clamp(17px,1.5vw,21px)] font-medium tabular-nums tracking-[-0.015em] transition-colors duration-300 ${
                    r.moved ? "text-[#ffb866]" : "text-cream"
                  }`}
                >
                  {r.value}
                </dd>
              </div>
            ))}
          </dl>

          <div className="flex min-h-[84px] flex-wrap content-start gap-2 sm:min-h-[36px]">
            {alerted ? (
              ["Shared with your cardiologist", "Family notified on high risk", "30-day report"].map(
                (chip) => (
                  <span
                    key={chip}
                    className="rounded-full bg-white/10 px-3.5 py-[7px] text-[13px] font-semibold text-cream"
                  >
                    {chip}
                  </span>
                )
              )
            ) : (
              <span className="rounded-full border border-white/15 px-3.5 py-[6px] text-[13px] font-semibold text-navy-100">
                {watching ? "No alert yet. Still watching." : "No alert. Nothing to share."}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* The 30 days. The slider is the chart's own axis: its handle sits exactly
          under the day being shown (both are inset by half the handle's width). */}
      <div className="border-t border-white/10 bg-[#050e1e]/50 px-[clamp(9px,calc(3.6vw-13px),43px)] pb-6 pt-7">
        <div className="mx-[13px] mb-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
          <label htmlFor="twin-day" className="font-display text-xl font-medium tracking-[-0.015em]">
            Drag through 30 days
          </label>
          <button
            type="button"
            onClick={playing ? stop : play}
            className="rounded-full border border-white/25 px-4 py-2 text-[14px] font-semibold text-cream transition-[background-color,color,transform] duration-150 hover:bg-cream hover:text-navy active:scale-[0.97]"
          >
            {playing ? "Pause" : "Replay"}
          </button>
        </div>

        <div className="relative mx-[13px] h-[150px] lg:h-[180px]">
          <svg
            viewBox={`0 0 ${CW} ${CH}`}
            className="absolute inset-0 h-full w-full overflow-visible"
            preserveAspectRatio="none"
            role="img"
            aria-label="Chart of an example signal staying inside a normal band for 16 days, then drifting above it."
          >
            {/* the person's normal band */}
            <rect x="0" y={BASE_Y - BAND_HALF} width={CW} height={BAND_HALF * 2} fill="#8ebdf2" fillOpacity="0.16" />
            {/* the day the twin would warn */}
            <line
              x1={xOf(ALERT_DAY)}
              x2={xOf(ALERT_DAY)}
              y1="0"
              y2={CH}
              stroke={alerted ? "#ffb866" : "#6b82ab"}
              strokeWidth="1"
              strokeDasharray="3 4"
              vectorEffect="non-scaling-stroke"
            />
            {/* days not reached yet */}
            <path
              d={linePath(1, DAYS)}
              fill="none"
              stroke="#6b82ab"
              strokeWidth="1.5"
              strokeDasharray="2 5"
              vectorEffect="non-scaling-stroke"
            />
            {/* days so far: cream while steady, amber from where the drift begins */}
            <path
              d={linePath(1, Math.min(day, DRIFT_START))}
              fill="none"
              stroke="#f3eee3"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
            />
            {day > DRIFT_START && (
              <path
                d={linePath(DRIFT_START, day)}
                fill="none"
                stroke="#ffb866"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
              />
            )}
          </svg>
          {/* where we are now */}
          <span
            aria-hidden="true"
            className="absolute -ml-px w-px bg-white/30"
            style={{ left: `${(xOf(day) / CW) * 100}%`, top: `${(yOf(day) / CH) * 100}%`, bottom: -14 }}
          />
          <span
            aria-hidden="true"
            className={`absolute -ml-[7px] -mt-[7px] h-3.5 w-3.5 rounded-full border-[3px] border-[#0a1b36] ${
              day > DRIFT_START ? "bg-[#ffb866]" : "bg-cream"
            }`}
            style={{ left: `${(xOf(day) / CW) * 100}%`, top: `${(yOf(day) / CH) * 100}%` }}
          />
          <span className="absolute left-0 text-[13px] font-medium text-accent-300" style={{ bottom: `${((CH - BASE_Y + BAND_HALF) / CH) * 100 + 3}%` }}>
            Your normal
          </span>
          <span
            className={`absolute top-0 whitespace-nowrap pr-3 text-[13px] font-medium ${alerted ? "text-[#ffb866]" : "text-navy-100"}`}
            style={{ right: `${100 - (xOf(ALERT_DAY) / CW) * 100}%` }}
          >
            Day {ALERT_DAY}: twin warns
          </span>
        </div>

        <input
          id="twin-day"
          type="range"
          className="twin-range mt-2.5"
          min={1}
          max={DAYS}
          step={1}
          value={day}
          style={{ "--fill": `${((day - 1) / (DAYS - 1)) * 100}%` } as React.CSSProperties}
          onChange={(e) => {
            stop();
            setDay(Number(e.target.value));
          }}
          aria-valuetext={`Day ${day} of 30. ${headline}`}
        />
        <div className="mx-[13px] flex justify-between text-[13px] text-navy-100">
          <span>Day 1</span>
          <span>Day 30</span>
        </div>
        <p className="mx-[13px] mt-5 max-w-[62em] text-[13px] leading-relaxed text-navy-200">
          Illustrative alert. The engine is in development. The numbers are examples, not real
          patient data or a measurement of how Triksha performs.
        </p>
      </div>
    </div>
  );
}
