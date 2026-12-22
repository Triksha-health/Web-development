import { useEffect, useRef, useState } from "react";
import JourneyTwin, { type TwinFocus } from "./JourneyTwin";

interface Step {
  tag: string;
  title: string;
  body: string;
  img: string;
  /**
   * Optional screen recording shown in place of the still, inside the same
   * frame. The still stays as its poster, and is what visitors who ask for
   * reduced motion see. Put the file in public/video and set the path here.
   */
  video?: string;
  alt: string;
  kind: "phone" | "wide";
  width: number;
  height: number;
}

const STEPS: Step[] = [
  {
    tag: "1. Senses you",
    title: "A wristband reads you every day",
    body: "Heart rate, heart-rate variability, breathing, temperature and movement, measured quietly, all day. The band is only the data layer; the intelligence is in the twin.",
    img: "/img/app-heart-rate.webp",
    // video: "/video/app-heart-rate.mp4",
    alt: "Triksha app heart rate screen showing the current reading against the last 14 days",
    kind: "phone",
    width: 786,
    height: 1648,
  },
  {
    tag: "2. Remembers you",
    title: "Your Health Book keeps every report",
    body: "Upload lab reports and records once. Triksha reads them, organises them, and gives you one health history you can hand any doctor in a tap.",
    img: "/img/healthbook.webp",
    alt: "Health Book web app showing a lab analysis snapshot with results and a summary",
    kind: "wide",
    width: 1305,
    height: 640,
  },
  {
    tag: "3. Simulates you",
    title: "The twin warns you, with the evidence",
    body: "When something drifts, your twin looks for the cause and where it could lead, then tells you in plain language, and why.",
    img: "/img/app-alerts.webp",
    alt: "Triksha app Twin Alerts screen listing detected drifts in order of risk",
    kind: "phone",
    width: 786,
    height: 1648,
  },
];

/** What the twin beside the steps does for each step, and the line shown with it. */
const TWIN_STORY: { focus: TwinFocus; caption: string; poster: string }[] = [
  { focus: "wrist", caption: "Reading the wrist", poster: "/img/twin-step-1.webp" },
  { focus: "records", caption: "One history, kept with you", poster: "/img/twin-step-2.webp" },
  { focus: "future", caption: "A possible future, seen early", poster: "/img/twin-step-3.webp" },
];

interface StepMediaProps {
  step: Step;
  className: string;
  /** Decorative copies (the pinned desktop stage) carry no alt text. */
  decorative?: boolean;
  /** False while this step is not the one on show; its video then waits. */
  active?: boolean;
}

/**
 * A step's screen: the still image, or a muted looping video when the step
 * has one. The video only plays while it is on screen, and is never used when
 * the visitor has asked for reduced motion.
 */
function StepMedia({ step, className, decorative = false, active = true }: StepMediaProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const onScreen = useRef(false);
  // Starts false so the prerendered HTML and the first render both show the still.
  const [useVideo, setUseVideo] = useState(false);

  useEffect(() => {
    if (!step.video) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => setUseVideo(!mq.matches);
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, [step.video]);

  useEffect(() => {
    const el = videoRef.current;
    if (!useVideo || !el) return;
    const sync = () => {
      if (onScreen.current && active) el.play().catch(() => {});
      else el.pause();
    };
    const obs = new IntersectionObserver(
      ([entry]) => {
        onScreen.current = entry.isIntersecting;
        sync();
      },
      { threshold: 0.25 }
    );
    obs.observe(el);
    sync();
    return () => {
      obs.disconnect();
      el.pause();
    };
  }, [useVideo, active]);

  if (useVideo && step.video) {
    return (
      <video
        ref={videoRef}
        src={step.video}
        poster={step.img}
        muted
        loop
        playsInline
        preload="none"
        width={step.width}
        height={step.height}
        aria-label={decorative ? undefined : step.alt}
        aria-hidden={decorative || undefined}
        className={`${className} object-cover`}
      />
    );
  }
  return (
    <img
      src={step.img}
      alt={decorative ? "" : step.alt}
      width={step.width}
      height={step.height}
      loading="lazy"
      className={className}
    />
  );
}

export default function HowItWorks() {
  const [active, setActive] = useState(0);
  const markRefs = useRef<(HTMLElement | null)[]>([]);

  // Desktop: the track is three screens long. The third of it crossing the
  // middle of the screen decides which step the pinned stage is telling.
  useEffect(() => {
    const els = markRefs.current.filter((el): el is HTMLElement => !!el);
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.step));
        });
      },
      { rootMargin: "-50% 0px -50% 0px", threshold: 0 }
    );
    els.forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, []);

  const goTo = (i: number) => markRefs.current[i]?.scrollIntoView({ block: "center" });

  return (
    <section id="how" className="sec">
      <div className="site-wrap flex flex-col gap-12 lg:gap-16">
        <div className="flex flex-col gap-6" data-reveal>
          <h2 className="h-display">How Triksha works</h2>
          <p className="lede">
            Fitness wearables count steps and beats. Triksha learns what normal looks like for
            you, then notices when you start moving away from it.
          </p>
        </div>

        {/* Phones, tablets and very short windows: one card per step. */}
        <div className="flex flex-col gap-5 stage:hidden">
          {STEPS.map((s, i) => (
            <article key={s.tag} data-reveal className="panel overflow-hidden md:grid md:grid-cols-2">
              <div className="relative h-[400px] overflow-hidden md:h-auto md:min-h-[560px]">
                <div className="stage absolute inset-0 !rounded-none">
                  <JourneyTwin focus={TWIN_STORY[i].focus} poster={TWIN_STORY[i].poster} />
                </div>
                <p className="absolute inset-x-6 bottom-5 z-10 flex flex-wrap justify-between gap-x-4 text-[13px] text-navy-100">
                  <span className="font-semibold text-cream">{TWIN_STORY[i].caption}</span>
                  <span>Digital twin, illustration</span>
                </p>
              </div>
              <div className="flex flex-col">
                <div className="flex flex-col gap-3 px-6 pb-8 pt-8 sm:px-8">
                  <p className="section-label">{s.tag}</p>
                  <h3 className="font-display text-[30px] font-medium leading-[1.1] tracking-[-0.025em]">
                    {s.title}
                  </h3>
                  <p className="text-[17px] text-body">{s.body}</p>
                </div>
                {/* The app screen, rising out of the bottom of the card. */}
                <div
                  className={`mt-auto flex justify-center overflow-hidden px-6 sm:px-8 ${
                    s.kind === "phone" ? "h-[300px]" : "pb-8"
                  }`}
                >
                  <StepMedia
                    step={s}
                    className={
                      s.kind === "phone"
                        ? "h-auto w-[230px] self-start rounded-[26px]"
                        : "h-auto w-full max-w-[460px] rounded-inner"
                    }
                  />
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* Desktop: a pinned stage. The steps on the left open one at a time, the
            twin in the middle acts each one out, and the real app screen for it
            stands on the right. */}
        <div className="relative hidden h-[280svh] stage:block">
          {STEPS.map((s, i) => (
            <div
              key={s.tag}
              ref={(el) => (markRefs.current[i] = el)}
              data-step={i}
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 h-1/3"
              style={{ top: `${(i * 100) / 3}%` }}
            />
          ))}

          <div className="stage sticky top-[calc(var(--nav-h)+16px)] h-[calc(100svh-var(--nav-h)-32px)] max-h-[860px]">
            <div className="absolute inset-y-0 left-[7%] right-[-7%]">
              <JourneyTwin focus={TWIN_STORY[active].focus} poster={TWIN_STORY[active].poster} />
            </div>
            {/* quiet ground behind the words */}
            <div
              aria-hidden="true"
              className="absolute inset-y-0 left-0 w-[52%] bg-[linear-gradient(90deg,#07142b_0%,#07142b_52%,rgba(7,20,43,0)_100%)]"
            />

            <ol className="absolute inset-y-0 left-0 z-10 flex w-[37%] flex-col justify-center gap-7 pl-[clamp(28px,3.6vw,56px)]">
              {STEPS.map((s, i) => (
                <li key={s.tag} className="how-step relative pl-7" data-active={active === i}>
                  <span aria-hidden="true" className="how-bar absolute inset-y-1 left-0 w-[2px] overflow-hidden rounded-full">
                    <span />
                  </span>
                  <p className="section-label">{s.tag}</p>
                  <h3 className="mt-1 font-display text-[clamp(25px,2.35vw,34px)] font-medium leading-[1.1] tracking-[-0.03em]">
                    <button
                      type="button"
                      onClick={() => goTo(i)}
                      className={`how-title text-left [text-wrap:balance] ${
                        active === i ? "text-cream" : "text-navy-200 hover:text-cream"
                      }`}
                    >
                      {s.title}
                    </button>
                  </h3>
                  <div className="how-more">
                    <div>
                      <p className="pt-3 text-[17px] leading-[1.55] text-navy-100">{s.body}</p>
                    </div>
                  </div>
                </li>
              ))}
            </ol>

            {STEPS.map((s, i) => (
              <div
                key={s.tag}
                data-active={active === i}
                aria-hidden={active !== i}
                className="how-screen absolute inset-y-0 right-[clamp(28px,3.6vw,56px)] z-10 flex items-center"
              >
                <StepMedia
                  step={s}
                  active={active === i}
                  className={
                    s.kind === "phone"
                      ? "h-auto max-h-[calc(100%-72px)] w-auto max-w-[clamp(230px,20vw,290px)] rounded-[clamp(26px,2.4vw,34px)] shadow-[0_40px_80px_-20px_rgba(0,0,0,0.75),0_0_0_1px_rgba(173,205,246,0.16)]"
                      : "h-auto w-[clamp(330px,29vw,420px)] rounded-inner shadow-[0_40px_80px_-20px_rgba(0,0,0,0.75),0_0_0_1px_rgba(173,205,246,0.16)]"
                  }
                />
              </div>
            ))}

            <p className="absolute bottom-7 left-[56%] z-10 -translate-x-1/2 whitespace-nowrap text-center text-[13px] text-navy-100">
              Digital twin, illustration
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
