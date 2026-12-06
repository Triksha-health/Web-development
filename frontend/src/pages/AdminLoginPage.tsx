import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { API_BASE } from "../lib/api";

const TOKEN_KEY = "triksha_admin_token";

/** Sign-in for the team. Not linked from the site; opened by its address. */
export default function AdminLoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Already signed in: go straight to the dashboard.
  if (localStorage.getItem(TOKEN_KEY)) return <Navigate to="/admin/waitlist" replace />;

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/admin/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      if (res.ok) {
        const data = (await res.json()) as { token: string };
        localStorage.setItem(TOKEN_KEY, data.token);
        navigate("/admin/waitlist");
      } else if (res.status === 401) {
        setError("That email or password is not right.");
      } else if (res.status === 429) {
        setError("Too many attempts. Please wait a few minutes and try again.");
      } else {
        setError("We could not sign you in just now. Please try again.");
      }
    } catch {
      setError("The server did not answer. Please check your connection and try again.");
    } finally {
      setLoading(false);
    }
  };

  const fieldLabel = "a-kicker !text-[color:var(--a-soft)]";

  return (
    <div className="admin-stage flex flex-col">
      <header className="site-wrap flex items-center justify-between py-6">
        <Link to="/" aria-label="Triksha home">
          <img src="/img/logo-triksha-on-dark.webp" alt="Triksha" width={472} height={219} className="h-[52px] w-auto" />
        </Link>
        <Link to="/" className="glass-btn">
          Back to the website
        </Link>
      </header>

      <main className="site-wrap grid flex-1 items-center gap-x-16 gap-y-10 pb-16 pt-6 lg:grid-cols-[1.1fr_minmax(0,460px)]">
        {/* Same voice as the homepage headline: mono label, two-line heading, quiet status line */}
        <div className="flex flex-col gap-6">
          <p className="a-kicker flex items-center gap-3">
            <span aria-hidden="true" className="inline-block h-px w-7 flex-none bg-[color:var(--a-sky)]" />
            Team only
          </p>
          <h1 className="font-display text-[clamp(40px,5.4vw,80px)] font-medium leading-[1] tracking-[-0.03em] text-[color:var(--a-text)]">
            <span className="block">Triksha</span>
            <span className="block text-[color:var(--a-sky)]">team dashboard.</span>
          </h1>
          <p className="max-w-[30em] text-[clamp(17px,1.4vw,20px)] leading-relaxed text-[color:var(--a-soft)]">
            Website visitors, waitlist sign-ups and messages from the pilot contact form, in one place.
          </p>
          <p className="flex items-center gap-2.5 text-sm text-[color:var(--a-mute)]">
            <span aria-hidden="true" className="h-2 w-2 flex-none rounded-full bg-[color:var(--a-teal)]" />
            Private page. It is not linked from the website.
          </p>
        </div>

        <form onSubmit={onSubmit} className="glass-panel flex w-full flex-col gap-3 p-7 sm:p-9">
          <h2 className="a-title pb-4 text-[30px]">Sign in</h2>

          <label htmlFor="admin-email" className={fieldLabel}>
            Email address
          </label>
          <input
            id="admin-email"
            type="email"
            name="email"
            autoComplete="username"
            inputMode="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="glass-field"
          />

          <div className="flex items-baseline justify-between pt-3">
            <label htmlFor="admin-password" className={fieldLabel}>
              Password
            </label>
            <button
              type="button"
              onClick={() => setShowPassword((s) => !s)}
              aria-pressed={showPassword}
              className="a-kicker rounded underline underline-offset-4 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--a-sky)]"
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>
          <input
            id="admin-password"
            type={showPassword ? "text" : "password"}
            name="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            aria-describedby="admin-status"
            className="glass-field"
          />

          <button type="submit" disabled={loading} className="a-primary mt-5 disabled:cursor-wait disabled:opacity-70">
            {loading ? "Signing in…" : "Sign in"}
          </button>

          <p id="admin-status" role="status" aria-live="polite" className="min-h-[1.5em] pt-1 text-[15px] font-semibold text-[#FFB4A8]">
            {error ||
              (loading ? (
                <span className="font-normal text-[color:var(--a-mute)]">This can take up to half a minute if the server was resting.</span>
              ) : null)}
          </p>
        </form>
      </main>
    </div>
  );
}
