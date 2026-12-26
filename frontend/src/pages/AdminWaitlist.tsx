import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { API_BASE } from "../lib/api";
import TrendChart from "../components/admin/TrendChart";

interface Signup {
  email: string;
  joiningFor?: "self" | "family" | "clinician";
  subscribedAt?: string;
}
interface Message {
  name: string;
  email: string;
  organisation?: string;
  topic?: string;
  message: string;
  createdAt?: string;
}
interface WaitlistData {
  total: number;
  byAudience: { self: number; family: number; clinician: number; unknown: number };
  items: Signup[];
}
interface Ranked {
  name: string;
  visitors: number;
}
interface Day {
  day: string;
  visitors: number;
  views: number;
}
interface Joined extends Ranked {
  signups: number;
}
interface Analytics {
  days: number;
  visitors: number;
  views: number;
  signups: number;
  today: Day;
  daily: Day[];
  pages: Ranked[];
  sources: Ranked[];
  devices: Ranked[];
  signupSources?: Joined[];
  campaigns?: Joined[];
  ai?: { visitors: number; signups: number; sources: Ranked[] };
  countingSince: string | null;
  previous: { visitors: number; views: number; signups: number } | null;
}

const AUDIENCE: Record<string, string> = { self: "Myself", family: "A family member", clinician: "A clinician" };
const DEVICE: Record<string, string> = { mobile: "Phone", tablet: "Tablet", desktop: "Computer" };
const PAGE: Record<string, string> = { "/": "Home", "/privacy": "Privacy policy", "/terms": "Terms of use" };
const RANGES = [7, 30, 90];
const TOKEN_KEY = "triksha_admin_token";

/**
 * A reply link for a sender's address. Only a plain address becomes a link:
 * anything with "?" or "&" in it could add hidden recipients or text to the
 * reply, so it is shown as text only.
 */
const PLAIN_EMAIL = /^[a-z0-9._+'-]+@[a-z0-9-]+(\.[a-z0-9-]+)+$/i;
const mailtoHref = (email: string): string | undefined =>
  PLAIN_EMAIL.test(email) ? `mailto:${email}` : undefined;

const when = (iso?: string) =>
  iso ? new Date(iso).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" }) : "Not recorded";
const dayLabel = (day: string) =>
  new Date(`${day}T00:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
const num = (n: number) => n.toLocaleString("en-IN");

const muted = "text-[color:var(--a-mute)]";
const soft = "text-[color:var(--a-soft)]";

/** Change against the period before, as a whole percentage. Null when there is nothing to compare with. */
function change(now: number, before: number | undefined | null): number | null {
  if (before === undefined || before === null || before === 0) return null;
  return Math.round(((now - before) / before) * 100);
}

/** The share of visitors who joined, from 0 to 1. Null when nobody visited. */
const joinedShare = (p: { visitors: number; signups: number } | null): number | null =>
  p && p.visitors > 0 ? p.signups / p.visitors : null;

function Delta({ pct, days }: { pct: number | null; days: number }) {
  if (pct === null) return null;
  const up = pct > 0;
  const flat = pct === 0;
  return (
    <span className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[14px]">
      <span
        className={`a-num inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[14px] font-semibold ${
          flat ? "bg-white/10 text-[color:var(--a-soft)]" : up ? "bg-[#2FB28C]/20 text-[#7FE3C4]" : "bg-[#E5674F]/20 text-[#FFB4A8]"
        }`}
      >
        <span aria-hidden="true">{flat ? "•" : up ? "▲" : "▼"}</span>
        {flat ? "No change" : `${up ? "Up" : "Down"} ${Math.abs(pct)}%`}
      </span>
      <span className={muted}>vs previous {days} days</span>
    </span>
  );
}

function Stat({ title, value, note, dot, children }: { title: string; value: string; note?: string; dot?: string; children?: React.ReactNode }) {
  return (
    <div className="glass-panel flex flex-col gap-4 p-6">
      <dt className="a-label flex items-center gap-2">
        {dot && <span aria-hidden="true" className="h-2 w-2 flex-none rounded-full" style={{ background: dot }} />}
        {title}
      </dt>
      <dd className="a-figure">{value}</dd>
      {(note || children) && (
        <dd className={`flex flex-col gap-2 text-[14px] ${muted}`}>
          {children}
          {note && <span>{note}</span>}
        </dd>
      )}
    </div>
  );
}

/** A ranked list where each row carries a thin bar for its share of the largest. */
function BarList({ title, rows, names, empty }: { title: string; rows: Ranked[]; names?: Record<string, string>; empty: string }) {
  const max = Math.max(1, ...rows.map((r) => r.visitors));
  const total = rows.reduce((sum, r) => sum + r.visitors, 0) || 1;
  return (
    <section className="glass-panel flex flex-col gap-5 p-6">
      <h3 className="a-label">{title}</h3>
      {rows.length === 0 && <p className={`text-[16px] ${muted}`}>{empty}</p>}
      <ul className="flex flex-col gap-4">
        {rows.map((r) => (
          <li key={r.name} className="flex flex-col gap-2">
            <div className="flex items-baseline justify-between gap-4">
              <span className="truncate text-[16px] font-medium text-[color:var(--a-text)]">{names?.[r.name] ?? r.name}</span>
              <span className="flex flex-none items-baseline gap-2">
                <span className="text-[16px] font-semibold tabular-nums text-[color:var(--a-text)]">{num(r.visitors)}</span>
                <span className={`a-num w-11 text-right text-[14px] ${muted}`}>{Math.round((r.visitors / total) * 100)}%</span>
              </span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-white/[0.08]">
              <div
                className="h-full rounded-full"
                style={{ width: `${Math.max(2, (r.visitors / max) * 100)}%`, background: "linear-gradient(90deg, #1B6BC9, #6FB0F2)" }}
              />
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Visitors and sign-ups side by side, with the share of visitors who joined. */
function JoinedTable({ title, first, rows, empty, note }: { title: string; first: string; rows: Joined[]; empty: string; note?: string }) {
  return (
    <section className="glass-panel flex min-w-0 flex-col gap-5 p-6">
      <h3 className="a-label">{title}</h3>
      {rows.length === 0 && <p className={`text-[16px] ${muted}`}>{empty}</p>}
      {rows.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[420px] text-left text-[16px]">
            <thead>
              <tr className={`a-num text-[14px] ${muted}`}>
                <th scope="col" className="pb-3 pr-4 font-medium">{first}</th>
                <th scope="col" className="pb-3 pr-4 text-right font-medium">Visitors</th>
                <th scope="col" className="pb-3 pr-4 text-right font-medium">Sign-ups</th>
                <th scope="col" className="pb-3 text-right font-medium">Joined</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.name} className="border-t border-white/[0.08]">
                  <th scope="row" className="max-w-[220px] truncate py-3 pr-4 font-medium text-[color:var(--a-text)]">{r.name}</th>
                  <td className="py-3 pr-4 text-right tabular-nums text-[color:var(--a-soft)]">{num(r.visitors)}</td>
                  <td className="py-3 pr-4 text-right font-semibold tabular-nums text-[color:var(--a-text)]">{num(r.signups)}</td>
                  <td className={`a-num py-3 text-right text-[14px] ${muted}`}>
                    {r.visitors > 0 ? `${((r.signups / r.visitors) * 100).toFixed(1)}%` : "No data"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {note && <p className={`text-[14px] ${muted}`}>{note}</p>}
    </section>
  );
}

/** Visits sent by AI assistants such as ChatGPT and Perplexity, as one group. */
function AiPanel({ ai }: { ai: NonNullable<Analytics["ai"]> }) {
  return (
    <section className="glass-panel flex flex-col gap-5 p-6">
      <h3 className="a-label">From AI assistants</h3>
      <div className="flex items-baseline gap-3">
        <span className="a-figure">{num(ai.visitors)}</span>
        <span className={`text-[14px] ${muted}`}>
          visitors, {num(ai.signups)} {ai.signups === 1 ? "sign-up" : "sign-ups"}
        </span>
      </div>
      {ai.sources.length === 0 && (
        <p className={`text-[16px] ${muted}`}>No visits from ChatGPT, Perplexity, Gemini, Copilot or Claude yet.</p>
      )}
      <ul className="flex flex-col gap-3">
        {ai.sources.map((r) => (
          <li key={r.name} className="flex items-baseline justify-between gap-4">
            <span className="truncate text-[16px] font-medium text-[color:var(--a-text)]">{r.name}</span>
            <span className="text-[16px] font-semibold tabular-nums text-[color:var(--a-text)]">{num(r.visitors)}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

// Each device keeps its own colour, whatever its rank.
const DEVICE_COLOR: Record<string, string> = { mobile: "var(--a-blue)", desktop: "var(--a-amber)", tablet: "var(--a-teal)" };

/** Share of visitors by device, as one divided bar with a key underneath. */
function DeviceShare({ rows }: { rows: Ranked[] }) {
  const total = rows.reduce((sum, r) => sum + r.visitors, 0);
  return (
    <section className="glass-panel flex flex-col gap-5 p-6">
      <h3 className="a-label">Devices</h3>
      {total === 0 && <p className={`text-[16px] ${muted}`}>No visits yet.</p>}
      {total > 0 && (
        <>
          <div className="flex h-3 gap-[2px] overflow-hidden rounded-full" role="img" aria-label={rows.map((r) => `${DEVICE[r.name] ?? r.name} ${Math.round((r.visitors / total) * 100)}%`).join(", ")}>
            {rows.map((r) => (
              <span key={r.name} className="h-full first:rounded-l-full last:rounded-r-full" style={{ width: `${(r.visitors / total) * 100}%`, background: DEVICE_COLOR[r.name] }} />
            ))}
          </div>
          <ul className="flex flex-col gap-4">
            {rows.map((r) => (
              <li key={r.name} className="flex items-baseline justify-between gap-4">
                <span className="flex items-center gap-2 text-[16px] font-medium text-[color:var(--a-text)]">
                  <span aria-hidden="true" className="h-3 w-3 flex-none rounded-[4px]" style={{ background: DEVICE_COLOR[r.name] }} />
                  {DEVICE[r.name] ?? r.name}
                </span>
                <span className="flex flex-none items-baseline gap-2">
                  <span className="text-[16px] font-semibold tabular-nums text-[color:var(--a-text)]">{num(r.visitors)}</span>
                  <span className={`a-num w-11 text-right text-[14px] ${muted}`}>{Math.round((r.visitors / total) * 100)}%</span>
                </span>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}

/**
 * Private page for the team: visitor numbers, who has joined the waitlist,
 * and messages sent through the pilot contact form. Needs the admin sign-in.
 */
export default function AdminWaitlist() {
  const navigate = useNavigate();
  const [waitlist, setWaitlist] = useState<WaitlistData | null>(null);
  const [messages, setMessages] = useState<Message[] | null>(null);
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [analyticsState, setAnalyticsState] = useState<"loading" | "ok" | "unavailable">("loading");
  const [days, setDays] = useState(30);
  const [error, setError] = useState("");
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    const headers = { Authorization: `Bearer ${localStorage.getItem(TOKEN_KEY)}` };
    let cancelled = false;
    (async () => {
      try {
        const [w, c] = await Promise.all([
          fetch(`${API_BASE}/api/admin/waitlist`, { headers }),
          fetch(`${API_BASE}/api/admin/contacts`, { headers }),
        ]);
        if (w.status === 401 || w.status === 403) {
          // signed out, or the sign-in has expired
          localStorage.removeItem(TOKEN_KEY);
          navigate("/admin/login", { replace: true });
          return;
        }
        if (!w.ok || !c.ok) throw new Error("bad response");
        const wj = (await w.json()) as WaitlistData;
        const cj = (await c.json()) as { items: Message[] };
        if (!cancelled) {
          setWaitlist(wj);
          setMessages(cj.items);
        }
      } catch {
        if (!cancelled) setError("Could not load the list. The server may be down. Please try again shortly.");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [navigate]);

  // Visitor numbers load on their own, so a problem there never hides the list.
  useEffect(() => {
    let cancelled = false;
    setAnalyticsState((s) => (s === "ok" ? s : "loading"));
    (async () => {
      try {
        const res = await fetch(`${API_BASE}/api/admin/analytics?days=${days}`, {
          headers: { Authorization: `Bearer ${localStorage.getItem(TOKEN_KEY)}` },
        });
        if (!res.ok) throw new Error("bad response");
        const data = (await res.json()) as Analytics;
        if (!cancelled) {
          setAnalytics(data);
          setAnalyticsState("ok");
        }
      } catch {
        if (!cancelled) setAnalyticsState("unavailable");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [days]);

  // The file needs the sign-in too, so it is fetched here and handed to the
  // browser as a download, instead of being a plain link.
  const downloadCsv = async () => {
    setDownloading(true);
    setError("");
    try {
      const res = await fetch(`${API_BASE}/api/admin/waitlist.csv`, {
        headers: { Authorization: `Bearer ${localStorage.getItem(TOKEN_KEY)}` },
      });
      if (!res.ok) throw new Error("bad response");
      const url = URL.createObjectURL(await res.blob());
      const a = document.createElement("a");
      a.href = url;
      a.download = "triksha-waitlist.csv";
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      setError("Could not download the file. Please try again.");
    } finally {
      setDownloading(false);
    }
  };

  const signOut = () => {
    // Tell the server too, so the sign-in ends there and not only in this browser.
    const token = localStorage.getItem(TOKEN_KEY);
    if (token) {
      fetch(`${API_BASE}/api/admin/logout`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        keepalive: true,
      }).catch(() => {});
    }
    localStorage.removeItem(TOKEN_KEY);
    navigate("/admin/login", { replace: true });
  };

  const share = joinedShare(analytics);
  const rate = share === null ? "No data" : `${(share * 100).toFixed(1)}%`;
  // The card shows a share, so it is compared with the share before, not with the number of sign-ups.
  const rateChange = share === null ? null : change(share, joinedShare(analytics?.previous ?? null));

  const h2 = "a-title text-subheading";
  const th = "a-label px-6 py-3 !text-[color:var(--a-mute)]";

  return (
    <div className="admin-stage">
      <div className="site-wrap flex flex-col gap-12 py-8 lg:py-10">
        <header className="glass-panel flex flex-wrap items-center justify-between gap-x-6 gap-y-4 px-5 py-4 sm:px-6">
          <div className="flex items-center gap-5">
            <Link to="/" aria-label="Triksha home" className="flex-none">
              <img src="/img/logo-triksha-on-dark.webp" alt="Triksha" width={472} height={219} className="h-[44px] w-auto" />
            </Link>
            <span aria-hidden="true" className="hidden h-9 w-px bg-white/15 sm:block" />
            <div className="flex flex-col gap-0.5">
              <h1 className="a-title text-minor">Team dashboard</h1>
              <p className="a-label !text-[color:var(--a-mute)]">Private · team only</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button type="button" onClick={downloadCsv} disabled={downloading || !waitlist} className="glass-btn disabled:opacity-60">
              {downloading ? "Preparing…" : "Download waitlist"}
            </button>
            <button type="button" onClick={signOut} className="glass-btn">
              Sign out
            </button>
          </div>
        </header>

        {error && (
          <p role="alert" className="glass-panel px-5 py-4 font-semibold text-[#FFB4A8]">
            {error}
          </p>
        )}

        {/* Website visitors */}
        <section className="flex flex-col gap-5">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="flex flex-col gap-2">
              <p className="a-label">Website</p>
              <h2 className={h2}>
                Visitors <span className="text-[color:var(--a-sky)]">in the last {days} days</span>
              </h2>
            </div>
            <div className="glass-panel flex gap-1 !rounded-xl p-1" role="group" aria-label="Time period">
              {RANGES.map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setDays(r)}
                  aria-pressed={days === r}
                  className={`glass-btn !rounded-lg !px-4 !py-2 ${days === r ? "" : "!border-transparent !bg-transparent"}`}
                >
                  {r}D<span className="sr-only"> ({r} days)</span>
                </button>
              ))}
            </div>
          </div>

          {analyticsState === "loading" && !analytics && <p className={muted}>Loading visitor numbers…</p>}
          {analyticsState === "unavailable" && (
            <p className={`glass-panel px-5 py-4 ${soft}`}>
              Visitor numbers could not be loaded just now. The waitlist below is not affected.
            </p>
          )}

          {analytics && analyticsState !== "unavailable" && (
            <>
              <dl className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <Stat title="Visitors today" value={num(analytics.today.visitors)} note={`${num(analytics.today.views)} page views today`} dot="var(--a-text)" />
                <Stat title="Visitors" value={num(analytics.visitors)} note="Each person counts once a day" dot="var(--a-blue)">
                  <Delta pct={change(analytics.visitors, analytics.previous?.visitors)} days={analytics.days} />
                </Stat>
                <Stat title="Page views" value={num(analytics.views)} dot="var(--a-amber)">
                  <Delta pct={change(analytics.views, analytics.previous?.views)} days={analytics.days} />
                </Stat>
                <Stat
                  title="Joined the waitlist"
                  value={rate}
                  note={`${num(analytics.signups)} sign-ups from ${num(analytics.visitors)} visitors`}
                  dot="var(--a-teal)"
                >
                  <Delta pct={rateChange} days={analytics.days} />
                </Stat>
              </dl>

              <section className="glass-panel flex flex-col gap-5 p-6 sm:p-7">
                <h3 className="a-label">Visitors and page views per day</h3>
                <TrendChart daily={analytics.daily} />
                <p className={`text-[14px] ${muted}`}>
                  {analytics.countingSince
                    ? `Counting started on ${dayLabel(analytics.countingSince)}. No cookies are used, and no personal details are stored.`
                    : "No visits recorded yet. Counting starts with the first visitor after this version goes live."}
                </p>
              </section>

              <div className="grid gap-4 lg:grid-cols-3">
                <BarList title="Most visited pages" rows={analytics.pages} names={PAGE} empty="No page views yet." />
                <BarList title="Where visitors came from" rows={analytics.sources} empty="No visits yet." />
                <DeviceShare rows={analytics.devices} />
              </div>

              <div className="grid gap-4 lg:grid-cols-3">
                <div className="min-w-0 lg:col-span-2">
                  <JoinedTable
                    title="Sign-ups by source"
                    first="Came from"
                    rows={analytics.signupSources ?? []}
                    empty="No visits or sign-ups yet."
                    note="Sign-ups made before this was added show as Not recorded."
                  />
                </div>
                {analytics.ai && <AiPanel ai={analytics.ai} />}
              </div>

              <JoinedTable
                title="Campaigns"
                first="Campaign"
                rows={analytics.campaigns ?? []}
                empty="No tagged links used yet. Add ?utm_source=linkedin&utm_campaign=founder-post to a link you share, and it will be counted here."
              />
            </>
          )}
        </section>

        {/* Waitlist */}
        <section className="flex flex-col gap-5">
          <div className="flex flex-col gap-2">
            <p className="a-label">Waitlist</p>
            <h2 className={h2}>
              People waiting <span className="text-[color:var(--a-sky)]">for Triksha</span>
            </h2>
          </div>
          {!waitlist && !error && <p className={muted}>Loading…</p>}
          {waitlist && (
            <>
              <dl className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <Stat title="On the waitlist" value={num(waitlist.total)} />
                <Stat title="For themselves" value={num(waitlist.byAudience.self)} />
                <Stat title="For a family member" value={num(waitlist.byAudience.family)} />
                <Stat title="Clinicians" value={num(waitlist.byAudience.clinician)} />
              </dl>
              {waitlist.byAudience.unknown > 0 && (
                <p className={`-mt-2 text-[14px] ${muted}`}>
                  {waitlist.byAudience.unknown} joined before we asked who they were joining for.
                </p>
              )}

              <div className="glass-panel overflow-x-auto">
                <table className="w-full min-w-[560px] text-left text-[16px]">
                  <caption className="a-label px-6 pb-3 pt-6 text-left">Sign-ups, newest first</caption>
                  <thead>
                    <tr className="border-b border-white/10">
                      <th className={th}>Email</th>
                      <th className={th}>Joining for</th>
                      <th className={th}>Joined</th>
                    </tr>
                  </thead>
                  <tbody>
                    {waitlist.items.map((s) => (
                      <tr key={s.email} className="border-b border-white/[0.07] transition-colors last:border-0 hover:bg-white/[0.05]">
                        <td className="px-6 py-4 font-semibold text-[color:var(--a-text)]">{s.email}</td>
                        <td className="px-6 py-4">
                          <span className={`inline-flex rounded-full border border-white/15 bg-white/[0.06] px-3 py-0.5 text-[14px] ${soft}`}>
                            {(s.joiningFor && AUDIENCE[s.joiningFor]) || "Not recorded"}
                          </span>
                        </td>
                        <td className={`a-num px-6 py-4 text-[14px] ${soft}`}>{when(s.subscribedAt)}</td>
                      </tr>
                    ))}
                    {waitlist.items.length === 0 && (
                      <tr>
                        <td colSpan={3} className={`px-6 py-6 ${muted}`}>
                          Nobody has joined yet.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </section>

        {/* Messages */}
        {messages && (
          <section className="flex flex-col gap-5">
            <div className="flex flex-col gap-2">
              <p className="a-label">Messages</p>
              <h2 className={h2}>
                From the <span className="text-[color:var(--a-sky)]">pilot contact form</span>
              </h2>
            </div>
            {messages.length === 0 && <p className={muted}>No messages yet.</p>}
            <ul className="grid gap-4 lg:grid-cols-2">
              {messages.map((m, i) => (
                <li key={`${m.email}-${m.createdAt}-${i}`} className="glass-panel flex flex-col gap-3 p-6">
                  <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1">
                    <span className="a-label" style={m.topic === "pilot" ? { color: "#7FE3C4" } : undefined}>
                      {m.topic === "pilot" ? "Clinical pilot" : "General"}
                    </span>
                    <span className={`a-num text-[14px] ${muted}`}>{when(m.createdAt)}</span>
                  </div>
                  <p className="a-title text-minor">
                    {m.name}
                    {m.organisation ? <span className={`font-normal ${soft}`}>, {m.organisation}</span> : null}
                  </p>
                  <a
                    href={mailtoHref(m.email)}
                    className="self-start text-[16px] font-semibold text-[color:var(--a-sky)] underline underline-offset-2 hover:text-white"
                  >
                    {m.email}
                  </a>
                  <p className={`whitespace-pre-wrap text-[16px] leading-relaxed ${soft}`}>{m.message}</p>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </div>
  );
}
