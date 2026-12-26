import { useState } from "react";
import { Link } from "react-router-dom";
import { API_BASE, isPlainEmail, wasSaved } from "../../lib/api";
import { track } from "../../lib/analytics";
import { visitOrigin } from "../../lib/visits";
import EndingMark from "./EndingMark";

const AUDIENCES = [
  { value: "self", label: "Myself" },
  { value: "family", label: "A family member" },
  { value: "clinician", label: "My patients (I’m a clinician)" },
];

type Status = { kind: "idle" } | { kind: "ok"; msg: string } | { kind: "err"; msg: string };

export default function Waitlist() {
  const [email, setEmail] = useState("");
  const [joiningFor, setJoiningFor] = useState("self");
  const [website, setWebsite] = useState("");
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const value = email.trim();
    if (!isPlainEmail(value)) {
      setStatus({ kind: "err", msg: "Please enter a valid email address." });
      return;
    }
    setLoading(true);
    setStatus({ kind: "idle" });
    try {
      // The doubled "newsletter" is deliberate: it is the path the deployed
      // backend actually serves (see backend/routes/newsletterRoutes.js).
      const res = await fetch(`${API_BASE}/api/newsletter/newsletter/subscribe`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: value, joiningFor, website, ...visitOrigin() }),
      });
      if (await wasSaved(res)) {
        setStatus({
          kind: "ok",
          msg: "You’re on the list. We’ll email you once, when Triksha is ready for you.",
        });
        setEmail("");
        track("waitlist_submit", { joiningFor });
      } else if (res.status === 429) {
        setStatus({
          kind: "err",
          msg: "Many people on your network have just joined, so we could not add you yet. Please try again in an hour, or on mobile data.",
        });
      } else {
        setStatus({ kind: "err", msg: "We couldn’t add you just now. Please try again." });
      }
    } catch {
      setStatus({
        kind: "err",
        msg: "Something went wrong. Please check your connection and try again.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    // The ending: back to the night sky the page opened on.
    <section className="finale sec" aria-labelledby="waitlist">
      <div className="site-wrap flex flex-col items-center text-center">
        {/* A cloud of dots gathers into the eye of the logo as this scrolls into view. */}
        <EndingMark className="mb-6 h-[180px] w-full max-w-[560px] sm:h-[240px] lg:mb-8 lg:h-[320px]" />
        {/* Links land here, not on the mark above, so the form is on screen too.
            The id sits on a wrapper because the heading itself moves as it appears. */}
        <div id="waitlist" className="scroll-mt-[calc(var(--nav-h)+28px)]">
          <h2
            className="font-display text-[clamp(46px,7.2vw,116px)] font-medium leading-[0.96] tracking-[-0.047em]"
            data-reveal
          >
            Join the waitlist
          </h2>
        </div>
        <p className="lede mt-6" data-reveal>
          Join the waitlist for family plans. No spam, just one email when Triksha is ready for
          you.
        </p>

        <form
          onSubmit={onSubmit}
          noValidate
          className="mt-10 flex w-full max-w-[560px] flex-col gap-5 text-left lg:mt-12"
          data-reveal
        >
          <div className="flex flex-col gap-2">
            <label htmlFor="wl-email" className="text-[15px] font-semibold">
              Email address
            </label>
            <input
              id="wl-email"
              type="email"
              name="email"
              autoComplete="email"
              inputMode="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              aria-invalid={status.kind === "err"}
              aria-describedby="wl-status"
              className="field-dark"
            />
          </div>
          <fieldset className="flex flex-col gap-2">
            <legend className="mb-2 text-[15px] font-semibold">I’m joining for</legend>
            <div className="choice-row">
              {AUDIENCES.map((a) => (
                <label key={a.value} className="choice">
                  <input
                    type="radio"
                    name="joiningFor"
                    value={a.value}
                    checked={joiningFor === a.value}
                    onChange={() => setJoiningFor(a.value)}
                    className="sr-only"
                  />
                  <span>{a.label}</span>
                </label>
              ))}
            </div>
          </fieldset>
          {/* Not for people: hidden from sight and from screen readers. Automated
              form-fillers complete it, which is how the server spots them. */}
          <div
            aria-hidden="true"
            // Styled here, not with utility classes, so it stays hidden even if the
            // stylesheet is out of date or fails to load.
            style={{ position: "absolute", left: "-9999px", top: "auto", width: 1, height: 1, overflow: "hidden", opacity: 0 }}
          >
            <label htmlFor="wl-website">Website</label>
            <input
              id="wl-website"
              name="website"
              tabIndex={-1}
              autoComplete="off"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="cta cta-blue mt-1 !py-4 !text-[17px] disabled:cursor-wait disabled:opacity-70"
          >
            {loading ? "Joining…" : "Join the waitlist"}
          </button>
          <p id="wl-status" role="status" aria-live="polite" className="min-h-[1.5em] text-center text-[15px] font-semibold">
            {status.kind !== "idle" && (
              <span
                className={
                  status.kind === "ok"
                    ? "inline-flex items-start gap-2 text-status-done"
                    : "text-[#ffb4a8]"
                }
              >
                {status.kind === "ok" && (
                  <svg
                    aria-hidden="true"
                    className="check-draw mt-0.5 flex-none"
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path pathLength={1} d="M5 12.5l4.5 4.5L19 7.5" />
                  </svg>
                )}
                {status.msg}
              </span>
            )}
          </p>
          <p className="-mt-2 text-center text-[14px] text-muted">
            We use your email only for this waitlist. See our{" "}
            <Link to="/privacy" className="text-link font-semibold">
              privacy policy
            </Link>
            .
          </p>
        </form>
      </div>
    </section>
  );
}
