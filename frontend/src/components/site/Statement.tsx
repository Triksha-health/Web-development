import type { CSSProperties } from "react";

const WORDS = "An alert you learn to ignore is worse than no alert at all.".split(" ");

// Alerts that only say "something happened". Each one a little more faded.
const NOISE = [
  { time: "9:12 am", fade: 0.3, inset: "9%" },
  { time: "2:05 pm", fade: 0.5, inset: "6%" },
  { time: "6:31 pm", fade: 0.75, inset: "3%" },
];

const DETAIL = [
  ["What changed", "Resting heart rate up, deep sleep down"],
  ["For how long", "12 days"],
  ["What to do", "Check in with your doctor"],
];

/**
 * A change of pace halfway down the page: one sentence, set large. The words
 * light up one after another as the band scrolls through the screen (see
 * .stmt in motion.css); without that support they are simply all lit.
 */
export default function Statement() {
  return (
    <section className="sec sec-join" aria-label="Why we avoid false alarms">
      <div className="site-wrap grid items-center gap-x-20 gap-y-14 lg:grid-cols-[1.3fr_1fr]">
        <div className="flex flex-col gap-8">
          <p
            data-reveal
            className="stmt font-display text-[clamp(42px,5.9vw,96px)] font-medium leading-[0.98] tracking-[-0.042em] text-ink-900"
          >
            {WORDS.map((word, i) => (
              <span
                key={i}
                className={word === "ignore" ? "stmt-dim" : "stmt-word"}
                style={{ "--w": i } as CSSProperties}
              >
                {word}
                {i < WORDS.length - 1 ? " " : ""}
              </span>
            ))}
          </p>
          <p className="lede" data-reveal style={{ "--i": 1 } as CSSProperties}>
            So Triksha is being built to stay quiet until a change holds for days, across more
            than one signal.
          </p>
        </div>

        <figure className="flex flex-col gap-5" data-reveal="right" style={{ "--i": 2 } as CSSProperties}>
          {/* A notification stack: the ones that say little are tucked
              behind, and the one with a reason sits on top. */}
          <div className="flex flex-col">
            <div className="flex flex-col" aria-hidden="true">
              {NOISE.map((n, i) => (
                <div
                  key={n.time}
                  className="noise-row -mb-5 flex h-[58px] items-start justify-between gap-4 rounded-t-[22px] border border-b-0 border-line-strong bg-canvas-paper px-5 pt-3 text-[14px] text-body"
                  style={{ opacity: n.fade, marginInline: n.inset, "--c": i } as CSSProperties}
                >
                  <span>Heart rate alert</span>
                  <span className="text-muted">{n.time}</span>
                </div>
              ))}
            </div>

            <div className="signal-card relative flex flex-col gap-4 rounded-[24px] bg-cream p-7 text-[#14202E] shadow-[0_24px_60px_rgba(0,0,0,0.45)]">
            <p className="flex items-center gap-2.5 text-[13px] font-semibold text-[#8F5008]">
              <span aria-hidden="true" className="h-2 w-2 rounded-full bg-[#C9781E]" />
              One alert, with the reason
            </p>
            <p className="font-display text-[clamp(23px,1.9vw,28px)] font-medium leading-[1.1] tracking-[-0.025em]">
              Your resting heart rate has been rising for 12 days.
            </p>
            <dl className="flex flex-col border-t border-[#DDD8CF]">
              {DETAIL.map(([k, v]) => (
                <div key={k} className="flex items-baseline justify-between gap-6 border-b border-[#DDD8CF] py-3 text-[15px]">
                  <dt className="flex-none text-[#545F6D]">{k}</dt>
                  <dd className="text-right font-medium">{v}</dd>
                </div>
              ))}
            </dl>
            </div>
          </div>

          <figcaption className="text-[13px] text-muted">
            Illustration. Alerts that say little, and one that says what changed, for how
            long, and what to do.
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
