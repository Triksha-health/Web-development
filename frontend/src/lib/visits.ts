import { API_BASE } from "./api";

/**
 * Tells our own backend that a page was opened, so the team dashboard can
 * show visitor numbers. No cookie is set and nothing is stored in the browser.
 *
 * Nothing is sent when the browser asks not to be tracked, on the team pages,
 * or while developing on localhost.
 */
let lastPath = "";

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
      body: JSON.stringify({ path, referrer: document.referrer }),
      keepalive: true,
    }).catch(() => {});
  } catch {
    // Counting visits must never break the page.
  }
}
