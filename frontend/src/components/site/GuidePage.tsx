import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { GUIDES, type Guide } from "../../content/guides";
import type { FaqItem } from "../../content/site";
import { usePageMeta } from "../../seo";

export interface GuideSection {
  id: string;
  title: string;
  body: ReactNode;
  /** A picture under the text, as wide as the column (see GuideFigures). */
  figure?: ReactNode;
}

interface GuidePageProps {
  guide: Guide;
  kicker: string;
  intro: string;
  /** Three or four plain facts a reader (or an AI assistant) can take away. */
  inShort: string[];
  sections: GuideSection[];
}

const DATE = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

function Questions({ items }: { items: FaqItem[] }) {
  return (
    <>
      {items.map((f) => (
        <div key={f.q} className="flex flex-col gap-1">
          <h3>{f.q}</h3>
          <p>{f.a}</p>
        </div>
      ))}
    </>
  );
}

/** Shared layout for the longer reading pages listed in src/content/guides.ts. */
export default function GuidePage({ guide, kicker, intro, inShort, sections: written }: GuidePageProps) {
  usePageMeta(guide.path);
  // The questions live with the guide's title (src/content/guides.ts), because
  // search engines are given the same ones. They always close the page.
  const sections: GuideSection[] = guide.faqs
    ? [...written, { id: "questions", title: "Common questions", body: <Questions items={guide.faqs} /> }]
    : written;
  const others = GUIDES.filter((g) => g.path !== guide.path);

  return (
    <>
      <header className="page-head">
      <div className="site-wrap">
        <nav aria-label="Breadcrumb" className="mb-10 text-[15px] text-muted">
          <Link to="/" className="text-link">
            Home
          </Link>
          <span aria-hidden="true" className="mx-2">
            /
          </span>
          <span aria-current="page">{guide.label}</span>
        </nav>

        <div className="flex max-w-[960px] flex-col gap-6">
          <p className="section-label">{kicker}</p>
          <h1 className="h-display">{guide.heading}</h1>
          <p className="lede">{intro}</p>
          <p className="section-label">
            Published by Triksha. Last updated{" "}
            <time dateTime={guide.updated}>{DATE.format(new Date(guide.updated))}</time>.
          </p>
        </div>
      </div>
      </header>

      <div className="page-body theme-light">
      <div className="site-wrap">
        <aside
          aria-label="In short"
          className="panel px-[clamp(24px,3.4vw,52px)] py-[clamp(28px,3vw,44px)]"
        >
          <p className="mb-5 font-display text-[clamp(25px,2.2vw,32px)] font-medium tracking-[-0.03em] text-ink-900">In short</p>
          <ul className="grid gap-x-14 gap-y-4 text-[17px] leading-[1.55] text-body lg:grid-cols-2">
            {inShort.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </aside>

        <div className="mt-16 grid gap-12 lg:mt-24 lg:grid-cols-[260px_1fr] lg:gap-24">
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

          {/* Text keeps a comfortable line length; pictures use the whole column. */}
          <article className="flex min-w-0 flex-col gap-14 [&>div]:max-w-[720px]">
            {sections.map((s) => (
              <section key={s.id} id={s.id}>
                <h2 className="mb-4 font-display text-[clamp(26px,2.4vw,36px)] font-medium leading-[1.1] tracking-[-0.03em]">
                  {s.title}
                </h2>
                <div className="flex max-w-[720px] flex-col gap-3 text-[18px] leading-[1.6] text-body [&_a]:text-accent-600 [&_a]:underline [&_a]:underline-offset-2 [&_h3]:mt-2 [&_h3]:font-display [&_h3]:text-xl [&_h3]:font-medium [&_h3]:text-ink-900 [&_ol]:flex [&_ol]:list-decimal [&_ol]:flex-col [&_ol]:gap-2 [&_ol]:pl-5 [&_strong]:font-semibold [&_strong]:text-ink-900 [&_ul]:flex [&_ul]:list-disc [&_ul]:flex-col [&_ul]:gap-2 [&_ul]:pl-5">
                  {s.body}
                </div>
                {s.figure && <div className="mt-9">{s.figure}</div>}
              </section>
            ))}

            <div
              role="note"
              className="rounded-[22px] border border-status-dot/50 bg-canvas-paper px-5 py-4 text-[15px] text-body"
            >
              <strong className="font-semibold text-status-wip">Triksha is in development.</strong>{" "}
              It is not a certified medical device and does not diagnose, treat or prevent any
              disease. Nothing on this page is medical advice. In an emergency, call 112.
            </div>

            <div className="flex flex-col gap-4 border-t border-line pt-8">
              <p className="font-display text-xl font-medium text-ink-900">Read next</p>
              <ul className="flex flex-col gap-2 text-[17px]">
                {others.map((g) => (
                  <li key={g.path}>
                    <Link to={g.path} className="text-link">
                      {g.label}
                    </Link>
                  </li>
                ))}
              </ul>
              <Link to="/#waitlist" className="cta cta-blue mt-2 self-start">
                Join the waitlist
              </Link>
            </div>
          </article>
        </div>
      </div>
      </div>
    </>
  );
}
