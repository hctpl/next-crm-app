/**
 * Docs on a separate public host (e.g. docs.nextcrm.app). The CRM `app` service
 * may call the internal docs deployment via Vercel `DOCS_URL` (binding — runtime only, server).
 */

/** Browser links and emails — use the public docs site, not DOCS_URL. */
export function getDocsPublicBaseUrl(): string {
  const fromEnv = process.env.NEXT_PUBLIC_DOCS_URL?.trim();
  if (fromEnv) return fromEnv.replace(/\/$/, "");
  return "https://docs.nextcrm.app";
}

export function docsPublicUrl(path: string): string {
  const base = getDocsPublicBaseUrl().replace(/\/$/, "");
  if (!path || path === "/") return base;
  const suffix = path.startsWith("/") ? path : `/${path}`;
  return `${base}${suffix}`;
}

/**
 * Server-only: internal docs base from the Vercel service binding.
 * Example: await fetch(new URL("api/search", process.env.DOCS_URL))
 */
export function getDocsInternalBaseUrl(): string | undefined {
  const bound = process.env.DOCS_URL?.trim();
  return bound ? bound.replace(/\/$/, "") : undefined;
}

export function docsInternalUrl(path: string): string | null {
  const base = getDocsInternalBaseUrl();
  if (!base) return null;
  const normalized = path.startsWith("/") ? path.slice(1) : path;
  return new URL(normalized, `${base}/`).toString();
}