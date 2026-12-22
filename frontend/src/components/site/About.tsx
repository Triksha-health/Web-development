import type { CSSProperties } from "react";
import { PEOPLE } from "../../content/site";

const SUPPORTERS: { name: string; kind: string; logo: string; lines: [string, string] }[] = [
  {
    name: "NIT Andhra Pradesh",
    kind: "Ignition grant",
    logo: "/img/nit-ap-logo.webp",
    lines: ["Where Triksha began, and where our advisor teaches.", "Its Ignition grant supports our early hardware work."],
  },
  {
    name: "Microsoft for Startups",
    kind: "Programme member",
    logo: "/img/microsoft-logo.svg",
    lines: ["Cloud credits and tools for early-stage startups.", "The Triksha backend runs on Microsoft Azure."],
  },
  {
    name: "Claude for Startups",
    kind: "Programme member",
    logo: "/img/claude-logo.svg",
    lines: ["The startup programme from Anthropic.", "We use Claude while building our software."],
  },
];

const LEGAL = "Triksha is built by VTY Triksha Health Tech Pvt Ltd.";

const step = (i: number) => ({ "--i": i }) as CSSProperties;

export default function About() {
  return (
    <section id="about" className="sec theme-light">
      <div className="site-wrap flex flex-col gap-14 lg:gap-20">
        {/* The story */}
        <div className="grid gap-x-16 gap-y-8 lg:grid-cols-[1fr_1.35fr]">
          <h2 className="h-display" data-reveal style={step(0)}>
            Why we started Triksha
          </h2>
          <div className="flex flex-col gap-7 lg:pt-2">
            <p
              className="font-display text-[clamp(24px,2.35vw,34px)] font-medium leading-[1.22] tracking-[-0.024em] text-ink-900 [text-wrap:pretty]"
              data-reveal
              style={step(1)}
            >
              Yashwanth started Triksha after his father’s illness went unnoticed until it was
              serious. That loss became one question: what if the body’s early signals could be
              read in time?
            </p>
            <p className="lede" data-reveal style={step(2)}>
              We started with the heart because heart disease so often arrives without any
              warning at all, and because the families left behind are the ones most ready to
              listen to an early one.
            </p>
          </div>
        </div>

        {/* The people */}
        <div>
          <h3 className="pb-6 font-display text-[clamp(23px,1.9vw,28px)] font-medium tracking-[-0.025em]">The team</h3>
          <ul className="grid gap-6 lg:grid-cols-2">
            {PEOPLE.map((p, i) => (
              <li
                key={p.name}
                data-reveal
                style={step(i)}
                className="panel grid overflow-hidden sm:grid-cols-[minmax(0,0.82fr)_1fr]"
              >
                <img
                  src={p.img}
                  alt={p.name}
                  width={880}
                  height={1100}
                  loading="lazy"
                  className="aspect-[4/5] h-full w-full object-cover"
                />
                <div className="flex flex-col gap-4 p-7 lg:p-8">
                  <div className="flex flex-col gap-1.5">
                    <h4 className="font-display text-[clamp(25px,2.1vw,31px)] font-medium leading-[1.08] tracking-[-0.03em]">
                      {p.name}
                    </h4>
                    <span className="section-label">{p.role}</span>
                  </div>
                  <p className="text-body">{p.bio}</p>
                  <a
                    href={p.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${p.name} on LinkedIn (opens in a new tab)`}
                    className="text-link mt-auto inline-flex items-center gap-2 self-start pt-2 text-[15px] font-semibold"
                  >
                    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M20.45 20.45h-3.55v-5.57c0-1.33-.03-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.47-.9 1.63-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z" />
                    </svg>
                    LinkedIn
                  </a>
                </div>
              </li>
            ))}
          </ul>
        </div>

        {/* Who supports the work */}
        <div>
          <h3 className="pb-6 font-display text-[clamp(23px,1.9vw,28px)] font-medium tracking-[-0.025em]">Supported by</h3>
          <ul className="grid divide-y divide-line-strong border-y border-line-strong md:grid-cols-3 md:divide-x md:divide-y-0">
            {SUPPORTERS.map((s, i) => (
              <li
                key={s.name}
                data-reveal
                style={step(i)}
                className="flex flex-col gap-5 py-8 md:px-8 md:py-10 md:first:pl-0 md:last:pr-0"
              >
                <div className="flex items-center gap-4">
                  <span className="flex h-14 w-14 flex-none items-center justify-center rounded-[16px] bg-white shadow-[inset_0_0_0_1px_rgb(var(--line))]">
                    <img src={s.logo} alt="" width={40} height={40} loading="lazy" className="h-10 w-10 object-contain" />
                  </span>
                  <div className="flex min-w-0 flex-col gap-1">
                    <h3 className="font-display text-[20px] font-medium leading-[1.2]">{s.name}</h3>
                    <span className="text-sm text-muted">{s.kind}</span>
                  </div>
                </div>
                <p className="text-[15px] leading-relaxed text-body">
                  {s.lines[0]}
                  <br />
                  {s.lines[1]}
                </p>
              </li>
            ))}
          </ul>
          <p className="pt-6 text-sm text-muted">{LEGAL}</p>
        </div>
      </div>
    </section>
  );
}
