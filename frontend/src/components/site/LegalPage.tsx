import type { ReactNode } from "react";

export interface LegalSection {
  id: string;
  title: string;
  body: ReactNode;
}

interface LegalPageProps {
  kicker: string;
  title: string;
  intro: string;
  /** The date this version took effect, as shown to the reader. */
  updated: string;
  /** The few things most people come to this page to find out. */
  inShort: string[];
  sections: LegalSection[];
}

/** Shared layout for the Privacy policy and Terms of use pages. */
export default function LegalPage({ kicker, title, intro, updated, inShort, sections }: LegalPageProps) {
  return (
    <>
    <header className="page-head">
      <div className="site-wrap flex flex-col gap-6">
        <p className="section-label">{kicker}</p>
        <h1 className="h-display">{title}</h1>
        <p className="lede">{intro}</p>
        <p className="section-label">Last updated: {updated}</p>
      </div>
    </header>

    <div className="page-body theme-light">
    <div className="site-wrap">

      <aside aria-label="In short" className="panel px-[clamp(24px,3.4vw,52px)] py-[clamp(28px,3vw,44px)]">
        <p className="mb-5 font-display text-[clamp(25px,2.2vw,32px)] font-medium tracking-[-0.03em] text-ink-900">In short</p>
        <ul className="grid gap-x-14 gap-y-4 text-[17px] leading-[1.55] text-body lg:grid-cols-2">
          {inShort.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      </aside>

      <div className="mt-16 grid gap-12 lg:mt-20 lg:grid-cols-[260px_1fr] lg:gap-24">
        <nav aria-label="On this page" className="lg:sticky lg:top-24 lg:self-start">
          <p className="section-label mb-3">On this page</p>
          <ol className="flex flex-col gap-2 text-[15px]">
            {sections.map((s) => (
              <li key={s.id}>
                <a href={`#${s.id}`} className="text-ink-900 no-underline hover:underline">
                  {s.title}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <article className="flex max-w-[720px] flex-col gap-14">
          {sections.map((s) => (
            <section key={s.id} id={s.id}>
              <h2 className="mb-4 font-display text-[clamp(26px,2.4vw,36px)] font-medium leading-[1.1] tracking-[-0.03em]">
                {s.title}
              </h2>
              <div className="flex flex-col gap-3 text-[17px] leading-[1.6] text-body [&_a]:text-accent-600 [&_a]:underline [&_a]:underline-offset-2 [&_h3]:mt-3 [&_h3]:font-display [&_h3]:text-xl [&_h3]:font-medium [&_h3]:text-ink-900 [&_strong]:font-semibold [&_strong]:text-ink-900 [&_ul]:flex [&_ul]:list-disc [&_ul]:flex-col [&_ul]:gap-1.5 [&_ul]:pl-5">
                {s.body}
              </div>
            </section>
          ))}
        </article>
      </div>
    </div>
    </div>
    </>
  );
}
