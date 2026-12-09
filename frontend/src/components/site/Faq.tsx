import type { CSSProperties } from "react";
import { Link } from "react-router-dom";
import { FAQS } from "../../content/site";

export default function Faq() {
  return (
    <section id="faq" className="sec theme-light">
      <div className="mx-auto flex w-full max-w-[900px] flex-col gap-8 px-[var(--page-pad)]">
      <h2 className="h-display" data-reveal>
        Questions
      </h2>
      <div className="flex flex-col border-t border-line-strong">
        {FAQS.map((f, i) => (
          <details
            key={f.q}
            data-reveal
            style={{ "--i": i } as CSSProperties}
            className="faq border-b border-line-strong"
          >
            <summary className="flex items-center justify-between gap-5 py-[22px] font-display text-[clamp(20px,2vw,24px)] font-medium transition-colors">
              {f.q}
              <span
                aria-hidden="true"
                className="faq-plus flex-none font-sans text-[26px] font-normal leading-none text-accent-600"
              >
                +
              </span>
            </summary>
            <p className="mb-[22px] text-[17px] text-body">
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
