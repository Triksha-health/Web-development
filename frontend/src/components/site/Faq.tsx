import type { CSSProperties } from "react";
import { Link } from "react-router-dom";
import { FAQS } from "../../content/site";

const step = (i: number) => ({ "--i": i }) as CSSProperties;

export default function Faq() {
  return (
    <section id="faq" className="sec theme-light">
      <div className="site-wrap grid items-start gap-x-20 gap-y-10 lg:grid-cols-[0.85fr_1.5fr]">
        <div className="flex flex-col gap-6 lg:sticky lg:top-28">
          <h2 className="h-display" data-reveal>
            Questions
          </h2>
          <p className="lede" data-reveal style={step(1)}>
            Short answers to what people ask us most.
          </p>
          <a
            href="mailto:support@trikshahealth.com?subject=A%20question%20about%20Triksha"
            data-reveal
            style={step(2)}
            className="faq-ask group mt-2 flex items-center justify-between gap-6 rounded-[22px] border border-line-strong px-6 py-5 text-ink-900"
          >
            <span className="flex flex-col">
              <span className="text-[14px] text-muted">Something else on your mind?</span>
              <span className="font-display text-[24px] font-medium tracking-[-0.025em]">Write to us</span>
            </span>
            <svg aria-hidden="true" viewBox="0 0 24 24" className="faq-arrow h-6 w-6 flex-none" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </a>
        </div>

        <div className="flex flex-col border-t border-line-strong">
          {FAQS.map((f, i) => (
            <details key={f.q} open={i === 0} data-reveal style={step(i)} className="faq border-b border-line-strong">
              <summary className="flex items-center justify-between gap-6 py-7 font-display text-[clamp(22px,2.1vw,31px)] font-medium leading-[1.15] tracking-[-0.028em] transition-colors lg:py-8">
                {f.q}
                <span aria-hidden="true" className="faq-toggle flex h-11 w-11 flex-none items-center justify-center rounded-full border border-line-strong">
                  <svg viewBox="0 0 16 16" className="faq-plus h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
                    <path d="M8 2v12M2 8h12" />
                  </svg>
                </span>
              </summary>
              <p className="mb-8 max-w-[38em] text-[clamp(17px,1.25vw,19px)] leading-[1.6] text-body">
                {f.a}
                {f.link && (
                  <>
                    {" "}
                    <Link to={f.link.to} className="text-link">
                      {f.link.label}
                    </Link>
                    .
                  </>
                )}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
