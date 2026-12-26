import { useEffect } from "react";
import { Link } from "react-router-dom";

/**
 * Shown for an address that does not exist. scripts/prerender.mjs writes it to
 * dist/404.html, which netlify.toml sends with a real "404 not found" status,
 * so search engines do not list mistyped addresses.
 */
export default function NotFoundPage() {
  useEffect(() => {
    document.title = "Page not found | Triksha";
  }, []);

  return (
    <div className="theme-light sec">
      <div className="site-wrap">
        <div className="flex max-w-[640px] flex-col gap-[18px]">
          <h1 className="h-display">Page not found</h1>
          <p className="lede">
            The address may be mistyped, or the page may have moved. You can start again from the
            homepage or read how Triksha works.
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-x-6 gap-y-4">
            <Link to="/" className="cta cta-navy">
              Go to the homepage
            </Link>
            <Link to="/how-it-works" className="text-ink-900 underline underline-offset-2">
              How Triksha works
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
