import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";

const step = (i: number) => ({ "--i": i }) as CSSProperties;

/**
 * Three situations, and where the light falls in the photo for each: the
 * grandfather, the father, then everyone. Positions are percentages of the
 * wide photo.
 */
const ROWS = [
  {
    title: "Someone in your family just had a heart scare",
    body: "The next twelve months are when families decide what to do about it. Triksha gives you something to do every day, not just at the next appointment.",
    light: { "--sx": "61%", "--sy": "45%", "--rx": "27%", "--ry": "120%" },
  },
  {
    title: "Your last lab report said “watch it”",
    body: "Borderline numbers, and the next test is a year away. Triksha watches the months in between and keeps every report in one place.",
    light: { "--sx": "18%", "--sy": "45%", "--rx": "26%", "--ry": "120%" },
  },
  {
    title: "You care for parents and kids at the same time",
    body: "One family account. Each person gets their own twin, and an alert can reach the family members they choose.",
    light: { "--sx": "48%", "--sy": "45%", "--rx": "78%", "--ry": "170%" },
  },
];

export default function Families() {
  const ref = useRef<HTMLDivElement>(null);
  // -1 until the section is on screen on a wide display: before that, and on
  // phones, all three are simply shown and the photo is left alone.
  const [active, setActive] = useState(-1);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || !window.matchMedia("(min-width: 768px)").matches) return;
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setActive(0);
        seen.disconnect();
      },
      { threshold: 0.35 }
    );
    seen.observe(el);
    return () => seen.disconnect();
  }, []);

  const live = active >= 0;
  const pick = (i: number) => {
    if (!live) return;
    setActive(i);
    setPaused(true);
  };

  return (
    <section id="families" className="sec theme-light">
      <div className="site-wrap flex flex-col gap-12 lg:gap-14">
        <div className="flex flex-col gap-6">
          <h2 className="h-display" data-reveal>
            Who Triksha is for
          </h2>
          <p className="lede" data-reveal style={step(1)}>
            Most people only start watching their heart after someone they love has a cardiac
            event. Triksha is for that moment, and for anyone who would rather not wait for it.
          </p>
        </div>

        <div ref={ref} className="flex flex-col gap-8 lg:gap-10">
          {/* One wide photo; phones get a tighter crop of the same picture.
              On wide screens the light in it follows the situation being read. */}
          <div className="relative overflow-hidden rounded-panel">
            <picture>
              <source
                media="(min-width: 640px)"
                srcSet="/img/family-home-wide-1400.webp 1400w, /img/family-home-wide-2232.webp 2232w"
                sizes="(min-width: 1536px) 1344px, 94vw"
                width={1400}
                height={700}
              />
              <img
                src="/img/family-home.webp"
                alt="Three generations of a family laughing together on a sofa at home, a small child in the middle"
                width={1077}
                height={718}
                loading="lazy"
                className="aspect-[3/2] w-full object-cover sm:aspect-[2/1]"
              />
            </picture>
            <div
              aria-hidden="true"
              className="who-spot hidden md:block"
              data-on={live}
              style={(live ? ROWS[active].light : undefined) as CSSProperties | undefined}
            />
          </div>

          <ol
            className="who-list grid gap-y-10 md:grid-cols-3 md:gap-x-8 lg:gap-x-12"
            data-live={live}
            data-paused={paused}
            onMouseLeave={() => setPaused(false)}
          >
            {ROWS.map((r, i) => (
              <li
                key={r.title}
                className="who-item flex cursor-default flex-col gap-4"
                data-active={i === active}
                onMouseEnter={() => pick(i)}
                onClick={() => pick(i)}
              >
                <span aria-hidden="true" className="who-track block h-[2px] w-full overflow-hidden bg-line-strong">
                  <span
                    key={`${active}-${paused}`}
                    className="who-fill block h-full w-full bg-accent-600"
                    onAnimationEnd={() => setActive((a) => (a + 1) % ROWS.length)}
                  />
                </span>
                <h3 className="font-display text-[clamp(23px,2.1vw,30px)] font-medium leading-[1.12] tracking-[-0.025em] text-ink-900 [text-wrap:balance]">
                  {r.title}
                </h3>
                <p className="text-[17px] leading-[1.55] text-body">{r.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
