import type { CSSProperties } from "react";
import { Link } from "react-router-dom";
import HeroTwin from "./HeroTwin";

/** Position in the hero's load-in sequence. */
const step = (i: number) => ({ "--i": i }) as CSSProperties;

export default function Hero() {
  return (
    // Full bleed. From 1024px the stage is exactly one screen tall, with the
    // text on the left and the twin filling the right, out to the screen edge.
    // Below that the two stack (see .hero-full in motion.css).
    <section id="top" className="hero-dark hero-full lg:flex lg:items-center">
      <div className="hero-text relative z-10 flex flex-col gap-6 pb-6 pt-10 lg:w-[50%] lg:gap-7 lg:pb-16 lg:pt-6">
        <p className="hero-in text-[clamp(16px,1.2vw,18px)] font-medium text-navy-100" style={step(0)}>
          They whisper before they shout
        </p>
        {/* Sized so each half sits on one line from 1024px up, which keeps
            the waitlist button on screen on a typical laptop. */}
        <h1 className="text-hero font-display !text-cream lg:text-[clamp(50px,5.9vw,96px)]">
          <span className="hero-in block [text-wrap:balance] lg:whitespace-nowrap" style={step(1)}>
            Know your heart’s risk
          </span>{" "}
          <span
            className="hero-in block text-accent-300 [text-wrap:balance] lg:whitespace-nowrap"
            style={step(2)}
          >
            before symptoms do.
          </span>
        </h1>
        <p
          className="hero-in max-w-[30em] text-[clamp(17px,1.4vw,20px)] leading-[1.55] text-navy-100 [text-wrap:pretty]"
          style={step(3)}
        >
          Triksha is a personal digital twin for your heart health. A wristband senses your
          body every day, your Health Book remembers every report, and the twin warns you,
          and the people you choose, when something starts to drift.
        </p>
        <div className="hero-in flex flex-wrap items-center gap-3 pt-1" style={step(4)}>
          <Link to="/#waitlist" className="cta cta-blue" data-magnetic>
            Join the waitlist
          </Link>
          <Link to="/#how" className="cta cta-outline">
            See how it works
          </Link>
        </div>
      </div>

      {/* The twin. Stacked under the text on small screens; from 1024px it is
          anchored right, about 58% of the screen wide, running to the edge. */}
      <div className="relative mx-[var(--page-pad)] mb-14 h-[580px] lg:absolute lg:inset-y-0 lg:right-0 lg:m-0 lg:h-auto lg:w-[58%]">
        <div className="absolute -left-[8%] -right-[8%] bottom-0 top-12 lg:inset-x-0 lg:top-[var(--nav-h)]">
          <HeroTwin />
        </div>

        <div className="absolute inset-x-0 top-1 flex flex-col items-center gap-0.5 whitespace-nowrap text-[13px] lg:left-auto lg:right-[var(--page-pad)] lg:top-[calc(var(--nav-h)+20px)] lg:items-end">
          <span className="relative flex justify-center text-[15px] font-semibold lg:justify-end">
            <span className="sig-calm text-[#8ce0ad]">Within your normal</span>
            <span className="sig-drift absolute inset-x-0 top-0 text-center text-[#ffb866] lg:text-right">
              Drifting
            </span>
          </span>
          <span className="text-navy-200">Digital twin, illustration</span>
        </div>

        <div className="drift-card absolute bottom-0 left-0 w-[min(340px,100%)] rounded-[24px] p-6 text-cream lg:bottom-10 lg:left-auto lg:right-[var(--page-pad)]">
          <div className="flex items-center justify-between gap-3 text-[13px]">
            <span className="font-semibold text-[#ffb866]">Twin noticed a drift</span>
            <span className="text-navy-100">Illustrative</span>
          </div>
          <p className="mt-3 font-display text-[22px] font-medium leading-[1.15] tracking-[-0.02em]">
            Your stress and sleep have shifted over 14 days.
          </p>
          <p className="mt-2.5 text-[15px] leading-[1.5] text-navy-100">
            Resting heart rate up 5 bpm. Deep sleep down. Worth a check-in with your doctor.
          </p>
          <p className="mt-4 border-t border-white/10 pt-3.5 text-[13px] font-semibold text-accent-300">
            Report ready for your cardiologist
          </p>
        </div>
      </div>

      {/* Where Triksha stands, said plainly on the first screen. */}
      <p
        className="hero-in hero-note relative z-10 pb-10 text-sm leading-relaxed text-navy-200 lg:absolute lg:bottom-10 lg:left-0 lg:pb-0"
        style={step(5)}
      >
        In development. First hospital pilot being planned. <br className="hidden lg:block" />
        Not yet a certified medical device.
      </p>
    </section>
  );
}
