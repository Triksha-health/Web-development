import { lazy, Suspense, useEffect, useRef, useState, type CSSProperties } from "react";
import TwinDemo from "./TwinDemo";
import { driftOnDay } from "./driftDays";
import { canRunScene } from "./JourneyTwin";

const ParticleShapeScene = lazy(() => import("../three/ParticleShapeScene"));

const step = (i: number) => ({ "--i": i }) as CSSProperties;

/**
 * The heart that answers the slider: calm and blue while the example signals
 * sit inside normal, turning amber and beating faster as they drift.
 * Decorative; the card beside it says the same thing in words.
 *
 * A still image shows first, and stays where the live scene is not used
 * (reduced motion, data saver, low-memory devices, no WebGL).
 */
function AlertHeart({ day }: { day: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [load, setLoad] = useState(false);
  const [live, setLive] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || !canRunScene()) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          obs.disconnect();
          setLoad(true);
        }
      },
      { rootMargin: "300px 0px" }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <div ref={ref} className={`journey absolute inset-0 ${live ? "is-live" : ""}`} aria-hidden="true">
      <div className="journey-poster">
        <img
          src="/img/heart-still.webp"
          alt=""
          width={800}
          height={800}
          loading="lazy"
          className="h-full w-full object-contain"
        />
      </div>
      {load && (
        <div className="journey-live">
          <Suspense fallback={null}>
            <ParticleShapeScene shape="heart" mix={driftOnDay(day)} onReady={() => setLive(true)} />
          </Suspense>
        </div>
      )}
    </div>
  );
}

export default function AlertSection() {
  const [day, setDay] = useState(30);

  return (
    <section id="alert" className="sec sec-join">
      <div className="site-wrap flex flex-col gap-12 lg:gap-16">
        <div className="flex flex-col gap-6">
          <h2 className="h-display" data-reveal style={step(0)}>
            What an alert looks like
          </h2>
          <p className="lede" data-reveal style={step(1)}>
            Every alert says what changed, how long it has been changing, and what to do next.
            You decide who else sees it: your family, your cardiologist, or both. If you add your
            cardiologist, each alert sends them a one-page PDF. We tune Triksha to avoid false
            alarms.
          </p>
        </div>
        <div data-reveal style={step(2)}>
          <TwinDemo onDayChange={setDay} twinSlot={<AlertHeart day={day} />} />
        </div>
      </div>
    </section>
  );
}
