import { Link } from "react-router-dom";
import { GUIDES } from "../../content/guides";

const linkClass =
  "self-start text-navy-100 no-underline underline-offset-4 transition-colors hover:text-cream hover:underline";

function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="site-footer text-navy-100">
      <div className="site-wrap flex flex-col gap-14 pb-12 lg:gap-20">
        <div className="flex flex-col gap-12 border-t border-white/10 pt-14 lg:flex-row lg:justify-between lg:gap-16 lg:pt-20">
          <div className="flex flex-col gap-6">
            <img
              src="/img/logo-triksha-on-dark.webp"
              alt="Triksha"
              width={472}
              height={219}
              loading="lazy"
              className="h-[84px] w-auto self-start lg:h-[100px]"
            />
            <p className="max-w-[11em] font-display text-[clamp(26px,2.5vw,36px)] font-medium leading-[1.08] tracking-[-0.032em] text-cream">
              Predict cardiac risk, before symptoms.
            </p>
          </div>

          <div className="grid gap-x-12 gap-y-10 sm:grid-cols-2 xl:grid-cols-4">
          <div className="flex flex-col gap-3 text-[15px]">
            <span className="text-[15px] font-semibold text-cream">Contact</span>
            <a href="mailto:yashwanth@trikshahealth.com" className={linkClass}>
              yashwanth@trikshahealth.com
            </a>
            <a href="tel:+917899940382" className={linkClass}>
              +91 78999 40382
            </a>
          </div>

          <div className="flex flex-col gap-3 text-[15px]">
            <span className="text-[15px] font-semibold text-cream">Learn</span>
            {GUIDES.map((g) => (
              <Link key={g.path} to={g.path} className={linkClass}>
                {g.label}
              </Link>
            ))}
          </div>

          <div className="flex flex-col gap-3 text-[15px]">
            <span className="text-[15px] font-semibold text-cream">Company</span>
            <Link to="/#about" className={linkClass}>
              About
            </Link>
            <Link to="/#clinicians" className={linkClass}>
              Clinical partners
            </Link>
            <a
              href="mailto:yashwanth@trikshahealth.com?subject=Investor%20enquiry"
              className={linkClass}
            >
              Investors
            </a>
          </div>

          <div className="flex flex-col gap-3 text-[15px]">
            <span className="text-[15px] font-semibold text-cream">Legal</span>
            <Link to="/privacy" className={linkClass}>
              Privacy policy
            </Link>
            <Link to="/terms" className={linkClass}>
              Terms of use
            </Link>
          </div>
          </div>
        </div>

        <div className="flex flex-col gap-2.5 text-[13px] leading-relaxed text-navy-200 lg:flex-row lg:items-end lg:justify-between lg:gap-16 [&>p:first-child]:max-w-[52em]">
          <p>
            Triksha is in development and is not a certified medical device. It does not
            diagnose, treat or prevent any disease. In an emergency, call 112.
          </p>
          <p>© {year} VTY Triksha Health Tech Pvt Ltd</p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
