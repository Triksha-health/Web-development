/**
 * Backend origin, no trailing slash. Configured via VITE_API_URL
 * (set in frontend/.env locally and in Netlify env for production).
 * All API paths are mounted under `${API_BASE}/api/...`.
 */
export const API_BASE = (import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");
