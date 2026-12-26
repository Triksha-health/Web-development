/**
 * Backend origin, no trailing slash. Configured via VITE_API_URL
 * (set in frontend/.env locally and in Netlify env for production).
 * All API paths are mounted under `${API_BASE}/api/...`.
 */
export const API_BASE = (import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");

/** The same check the backend makes (backend/utils/email.js). */
export const isPlainEmail = (value: string): boolean =>
  value.length <= 254 && /^[a-z0-9._+'-]+@[a-z0-9-]+(\.[a-z0-9-]+)+$/i.test(value);

/**
 * True only when our backend itself says the form was saved. An "OK" status is
 * not enough: a wrongly set address can answer OK with a web page, and the
 * visitor would be thanked for something nobody received.
 */
export async function wasSaved(res: Response): Promise<boolean> {
  if (!res.ok) return false;
  try {
    const data = (await res.json()) as { success?: boolean } | null;
    return data?.success === true;
  } catch {
    return false;
  }
}
