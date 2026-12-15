import { API_BASE } from "./api";

/**
 * Tells our own backend that a page was opened, so the team dashboard can
 * show visitor numbers. No cookie is set and nothing is stored in the browser.
 *
 * Nothing is sent when the browser asks not to be tracked, on the team pages,
 * or while developing on localhost.
 */
let lastPath = "";

export interface VisitOrigin {
  referrer?: string;
  utmSource?: string;
  utmCampaign?: string;
}

// Read once, when the site is first opened, and kept in memory only: the
// tags are on the address of the first page and gone after the next click.
let origin: VisitOrigin | null = null;

/**
 * Where this visit came from: the site that linked here, and the tags of the
 * link if it had any ("?utm_source=linkedin&utm_campaign=founder-post").
 * Empty when the browser asks not to be tracked.
 */
export function visitOrigin(): VisitOrigin {
  if (typeof window === "undefined") return {};
  const nav = navigator as Navigator & { globalPrivacyControl?: boolean };
  if (nav.doNotTrack === "1" || nav.globalPrivacyControl) return {};
  if (!origin) {
    const tags = new URLSearchParams(window.location.search);
    origin = {
      referrer: document.referrer || undefined,
      utmSource: tags.get("utm_source")?.slice(0, 60) || undefined,
      utmCampaign: tags.get("utm_campaign")?.slice(0, 40) || undefined,
    };
  }
  return origin;
}

export function recordVisit(path: string): void {
  if (typeof window === "undefined" || !API_BASE) return;
  if (path === lastPath || path.startsWith("/admin")) return;
  lastPath = path;

  const nav = navigator as Navigator & { globalPrivacyControl?: boolean };
  if (nav.doNotTrack === "1" || nav.globalPrivacyControl) return;
  if (/^(localhost|127\.0\.0\.1)$/.test(window.location.hostname)) return;

  try {
    void fetch(`${API_BASE}/api/visit`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ path, ...visitOrigin() }),
      keepalive: true,
    }).catch(() => {});
  } catch {
    // Counting visits must never break the page.
  }
}
