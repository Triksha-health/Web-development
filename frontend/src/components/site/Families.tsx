import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";

const step = (i: number) => ({ "--i": i }) as CSSProperties;

/**
 * Three situations, and where the light falls in the photo for each: the
 * grandparents, the father, then everyone. Positions are percentages of the
 * wide photo.
 */
const ROWS = [
  {
    title: "Someone in your family just had a heart scare",
    body: "The next twelve months are when families decide what to do about it. Triksha gives you something to do every day, not just at the next appointment.",
    light: { "--sx": "48%", "--sy": "42%", "--rx": "30%", "--ry": "120%" },
  },
  {
    title: "Your last lab report said “watch it”",
    body: "Borderline numbers, and the next test is a year away. Triksha watches the months in between and keeps every report in one place.",
    light: { "--sx": "31%", "--sy": "42%", "--rx": "24%", "--ry": "120%" },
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
        <div className="grid items-end gap-x-16 gap-y-6 lg:grid-cols-[1.25fr_1fr]">
          <div className="flex flex-col gap-[18px]" data-reveal>
            <h2 className="h-display">Who Triksha is for</h2>
          </div>
          <p className="lede" data-reveal style={step(1)}>
            Most people only start watching their heart after someone they love has a cardiac
            event. Triksha is for that moment, and for anyone who would rather not wait for it.
          </p>
        </div>

        <div ref={ref} className="flex flex-col gap-8 lg:gap-10">
          {/* One wide photo; phones get a tighter crop of the same picture.
              On wide screens the light in it follows the situation being read. */}
          <div className="relative overflow-hidden rounded-2xl">
            <picture>
              <source
                media="(min-width: 640px)"
                srcSet="/img/family-wide-1400.webp 1400w, /img/family-wide-2400.webp 2400w"
                sizes="(min-width: 1536px) 1344px, 94vw"
              />
              <img
                src="/img/family-portrait-900.webp"
                alt="Three generations of a family sitting together on a sofa at home, smiling"
                width={900}
                height={675}
                loading="lazy"
                className="aspect-[4/3] w-full object-cover sm:aspect-[7/3]"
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
                <h3 className="font-display text-[clamp(22px,2.1vw,30px)] font-medium leading-[1.15] tracking-[-0.012em] text-ink-900 [text-wrap:balance]">
                  {r.title}
                </h3>
                <p className="text-body">{r.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
