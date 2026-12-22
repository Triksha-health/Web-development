import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import DriftChart, { DayScale } from "./DriftChart";
import { ALERT_DAY, DAYS, DRIFT_START, bpmOn, driftOnDay as drift } from "./driftDays";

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

/** What the panel says while steady, while watching, and once it has warned. */
const HEADLINES = [
  "Your heart is steady, inside your normal.",
  "Something small is shifting. Your twin is watching it.",
  "Your heart is working harder than your normal.",
];
const CHIPS = [
  ["No alert. Nothing to share."],
  ["No alert yet. Still watching."],
  ["Shared with your cardiologist", "Family notified on high risk", "30-day report"],
];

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

  const stage = alerted ? 2 : watching ? 1 : 0;

  const stressText =
    stress > 0 ? `+${stress}% over ${driftDays} ${driftDays === 1 ? "day" : "days"}` : "Within your normal";
  const sleepText = p >= 0.5 ? "Less deep sleep" : p > 0.12 ? "Slightly less deep sleep" : "Within your normal";
  const rhrText = rhr > 0 ? `+${rhr} bpm` : "Within your normal";

  // Slider bar: steady days, drifting days, days to come. The handle is 26px wide,
  // so a day sits at 13px + its share of what is left.
  const spot = (d: number) => `calc(13px + (100% - 26px) * ${((d - 1) / (DAYS - 1)).toFixed(4)})`;
  const steady = spot(Math.min(day, DRIFT_START));
  const track = `linear-gradient(90deg, #4e93de ${steady}, #ffb866 ${steady}, #ffb866 ${spot(day)}, rgba(142, 189, 242, 0.2) ${spot(day)})`;

  const rows = [
    { label: "Stress markers", value: stressText, moved: stress > 0 },
    { label: "Sleep pattern", value: sleepText, moved: p > 0.12 },
    { label: "Resting heart rate", value: rhrText, moved: rhr > 0 },
    {
      label: "What to do next",
      value: alerted ? "Talk to your doctor" : watching ? "Nothing yet" : "Nothing",
      moved: false,
    },
  ];

  return (
    <div ref={cardRef} className="stage" style={{ "--glow-x": "26%" } as CSSProperties}>
      <div className="grid lg:grid-cols-[1fr_1fr]">
        {/* The heart. It changes colour and pace as the days go by. */}
        <div className="relative h-[300px] sm:h-[360px] lg:h-auto lg:min-h-[500px]">{twinSlot}</div>

        <div className="relative flex flex-col justify-center gap-7 px-[clamp(22px,3.6vw,56px)] pb-6 pt-2 lg:py-12 lg:pl-0">
          <div className="flex flex-col gap-3" aria-live="polite">
            <p className="text-[15px] font-medium text-navy-100">You, 38. Day {day} of 30.</p>
            {/* All three share one grid cell, so the panel never changes height and
                the slider below stays put while it is dragged. Same for the chips. */}
            <div className="grid max-w-[17em] font-display text-[clamp(28px,3vw,44px)] font-medium leading-[1.05] tracking-[-0.032em] text-cream [text-wrap:balance]">
              {HEADLINES.map((text, i) => (
                <p key={text} className={`[grid-area:1/1] ${i === stage ? "" : "invisible"}`}>
                  {text}
                </p>
              ))}
            </div>
          </div>

          <dl className="flex flex-col">
            {rows.map((r) => (
              <div
                key={r.label}
                className="flex items-baseline justify-between gap-3 border-t border-white/10 py-4 sm:gap-4"
              >
                <dt className="text-navy-100">{r.label}</dt>
                <dd
                  className={`text-right font-display text-[16px] font-medium sm:text-[clamp(17px,1.5vw,21px)] tabular-nums tracking-[-0.015em] transition-colors duration-300 ${
                    r.moved ? "text-[#ffb866]" : "text-cream"
                  }`}
                >
                  {r.value}
                </dd>
              </div>
            ))}
          </dl>

          <div className="grid">
            {CHIPS.map((chips, i) => (
              <div
                key={i}
                className={`flex flex-wrap content-start gap-2 [grid-area:1/1] ${i === stage ? "" : "invisible"}`}
              >
                {chips.map((chip) => (
                  <span
                    key={chip}
                    className={`rounded-full border px-3.5 py-[6px] text-[13px] font-semibold ${
                      i === 2 ? "border-transparent bg-white/10 text-cream" : "border-white/15 text-navy-100"
                    }`}
                  >
                    {chip}
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* The 30 days. The slider is the chart's own time axis: its handle sits
          exactly under the day being shown (see .drift-area). */}
      <div className="border-t border-white/10 bg-[#050e1e]/60 px-[clamp(18px,3.6vw,56px)] pb-7 pt-8 lg:pb-9 lg:pt-10">
        <div className="mb-7 flex items-start justify-between gap-6 lg:mb-9">
          <div className="flex flex-col gap-2.5">
            <label htmlFor="twin-day" className="font-display text-[clamp(22px,1.9vw,28px)] font-medium leading-[1.1] tracking-[-0.026em]">
              Drag through 30 days
            </label>
            <p className="flex flex-wrap items-center gap-x-5 gap-y-1 text-[14px] text-navy-100">
              <span>Resting heart rate, beats a minute</span>
              <span className="flex items-center gap-2">
                <span aria-hidden="true" className="h-[5px] w-[5px] rounded-full bg-[#a9d0fa]" /> Each night
              </span>
              <span className="flex items-center gap-2">
                <span aria-hidden="true" className="h-[3px] w-5 rounded-full bg-[#a9d0fa]" /> Trend
              </span>
            </p>
          </div>
          <button
            type="button"
            onClick={playing ? stop : play}
            className="flex min-h-[44px] flex-none items-center gap-2.5 rounded-full border border-white/20 bg-white/[0.06] px-5 text-[15px] font-semibold text-cream transition-[background-color,color,transform] duration-150 hover:bg-cream hover:text-navy active:scale-[0.97]"
          >
            <svg aria-hidden="true" width="10" height="12" viewBox="0 0 10 12" fill="currentColor">
              <path d={playing ? "M0 0h3.2v12H0zM6.8 0H10v12H6.8z" : "M0 .6v10.8a.6.6 0 0 0 .9.5l8.7-5.4a.6.6 0 0 0 0-1L.9.1A.6.6 0 0 0 0 .6Z"} />
            </svg>
            {playing ? "Pause" : "Replay"}
          </button>
        </div>

        <div className="drift-area" data-playing={playing}>
          <DriftChart
            day={day}
            onPick={(d) => {
              stop();
              setDay(d);
            }}
          />
          <input
            id="twin-day"
            type="range"
            className="twin-range"
            min={1}
            max={DAYS}
            step={1}
            value={day}
            style={{ "--track": track } as CSSProperties}
            onChange={(e) => {
              stop();
              setDay(Number(e.target.value));
            }}
            aria-valuetext={`Day ${day} of 30, ${bpmOn(day)} beats a minute. ${HEADLINES[stage]}`}
          />
          <DayScale day={day} />
        </div>
        <p className="mt-8 text-[13px] leading-relaxed text-navy-200 [text-wrap:pretty]">
          Illustrative alert. The engine is in development. The numbers are examples, not real
          patient data or a measurement of how Triksha performs.
        </p>
      </div>
    </div>
  );
}
