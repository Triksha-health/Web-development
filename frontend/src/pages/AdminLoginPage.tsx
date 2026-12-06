import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { API_BASE } from "../lib/api";

const TOKEN_KEY = "triksha_admin_token";

const fieldClass =
  "w-full rounded-lg border border-[rgb(var(--field-border))] bg-white px-[18px] py-4 text-[17px] text-[#14202E] placeholder:text-[#6B7480] focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-600";

/** Sign-in for the team. Not linked from the site; opened by its address. */
export default function AdminLoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Already signed in: go straight to the list.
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

  return (
    <div className="theme-light flex min-h-screen items-center bg-canvas text-ink-900">
      <div className="site-wrap flex justify-center py-12">
        <form onSubmit={onSubmit} className="flex w-full max-w-[440px] flex-col gap-3.5">
          <p className="section-label">Team only</p>
          <h1 className="h-display pb-4">Sign in</h1>

          <label htmlFor="admin-email" className="text-sm font-semibold">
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
            className={fieldClass}
          />

          <div className="flex items-baseline justify-between pt-1">
            <label htmlFor="admin-password" className="text-sm font-semibold">
              Password
            </label>
            <button
              type="button"
              onClick={() => setShowPassword((s) => !s)}
              aria-pressed={showPassword}
              className="text-link text-sm font-semibold"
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
            className={fieldClass}
          />

          <button
            type="submit"
            disabled={loading}
            className="cta cta-blue mt-3 !py-4 !text-[17px] disabled:cursor-wait disabled:opacity-70"
          >
            {loading ? "Signing in…" : "Sign in"}
          </button>

          <p id="admin-status" role="status" aria-live="polite" className="min-h-[1.5em] text-[15px] font-semibold text-[#9B1C1C]">
            {error || (loading ? <span className="font-normal text-muted">This can take up to half a minute if the server was resting.</span> : null)}
          </p>

          <Link to="/" className="text-link self-start text-[15px] font-semibold">
            Back to the website
          </Link>
        </form>
      </div>
    </div>
  );
}
