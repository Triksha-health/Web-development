import { StrictMode } from "react";
import { renderToString } from "react-dom/server";
import { StaticRouter } from "react-router-dom/server";
import App from "./App";
import { PAGE_META, PRERENDER_ROUTES, SITE_URL, structuredData } from "./seo";

/**
 * Build-time entry used by scripts/prerender.mjs. Mirrors the tree
 * in boot.tsx so the browser can hydrate the HTML it produces.
 */
export function render(url: string): string {
  return renderToString(
    <StrictMode>
      <StaticRouter location={url}>
        <App />
      </StaticRouter>
    </StrictMode>
  );
}

export { PAGE_META, PRERENDER_ROUTES, SITE_URL, structuredData };
