/**
 * Public docs base URL for metadata and OG tags.
 * On a unified domain (Vercel services), set NEXT_PUBLIC_DOCS_SITE_URL on the docs service
 * to the CRM origin (e.g. https://democrm.vensailabs.in). Paths stay under /docs.
 */
export function getDocsSiteUrl(): string {
  const fromEnv = process.env.NEXT_PUBLIC_DOCS_SITE_URL?.trim();
  if (fromEnv) return fromEnv.replace(/\/$/, "");
  return "https://docs.nextcrm.app";
}

export function docsMetadataBase(): URL {
  return new URL(getDocsSiteUrl());
}