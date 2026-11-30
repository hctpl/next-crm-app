function normalizeOrigin(url: string | undefined): string | undefined {
  if (!url?.trim()) return undefined;
  try {
    return new URL(url.trim().replace(/\/$/, "")).origin;
  } catch {
    return url.trim().replace(/\/$/, "");
  }
}

/** e.g. democrm.vensailabs.in → vensailabs.in when env is not set explicitly. */
export function inferPlatformParentDomain(): string | null {
  const explicit = process.env.NEXT_PUBLIC_PLATFORM_DOMAIN?.trim();
  if (explicit) return explicit.replace(/^\./, "");

  for (const raw of [
    process.env.NEXT_PUBLIC_APP_URL,
    process.env.BETTER_AUTH_URL,
    process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : undefined,
    process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : undefined,
  ]) {
    if (!raw?.trim()) continue;
    try {
      const host = new URL(raw.trim()).hostname.toLowerCase();
      const parts = host.split(".").filter(Boolean);
      if (parts.length >= 3) return parts.slice(-2).join(".");
    } catch {
      /* ignore */
    }
  }
  return null;
}

/** Wildcard patterns supported by Better Auth (see trustedOrigins docs). */
export function platformTrustedOriginPatterns(parentDomain: string | null): string[] {
  if (!parentDomain) return [];
  return [`https://*.${parentDomain}`, `http://*.${parentDomain}`];
}

/** Origins Better Auth should accept (comma-separated optional extras for domain migrations). */
export function getBetterAuthTrustedOrigins(): string[] {
  const fromEnv = process.env.BETTER_AUTH_TRUSTED_ORIGINS?.split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

  const parentDomain = inferPlatformParentDomain();

  return Array.from(
    new Set(
      [
        "http://localhost:3000",
        normalizeOrigin(process.env.NEXT_PUBLIC_APP_URL),
        normalizeOrigin(process.env.BETTER_AUTH_URL),
        process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL.replace(/\/$/, "")}` : undefined,
        process.env.VERCEL_PROJECT_PRODUCTION_URL
          ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL.replace(/\/$/, "")}`
          : undefined,
        ...platformTrustedOriginPatterns(parentDomain),
        ...(fromEnv ?? []),
      ].filter(Boolean) as string[],
    ),
  );
}

/**
 * When the browser posts to the same host it loaded (e.g. democrm.vensailabs.in),
 * trust that origin even if BETTER_AUTH_URL still points at another alias.
 */
function resolveBrowserOrigin(request: Request | undefined): string | null {
  if (!request?.headers) return null;
  const raw = request.headers.get("origin")?.trim();
  if (raw && raw !== "null") return raw;
  const referer = request.headers.get("referer")?.trim();
  if (!referer) return null;
  try {
    return new URL(referer).origin;
  } catch {
    return null;
  }
}

export function getRequestTrustedOrigins(request?: Request): string[] {
  if (!request?.headers) return [];

  const originHeader = resolveBrowserOrigin(request);
  if (!originHeader) return [];

  let originUrl: URL;
  try {
    originUrl = new URL(originHeader);
  } catch {
    return [];
  }

  const requestHost = request.headers.get("host")?.split(":")[0]?.toLowerCase();
  const originHost = originUrl.hostname.toLowerCase();
  if (!requestHost || requestHost !== originHost) return [];

  if (originUrl.protocol !== "http:" && originUrl.protocol !== "https:") return [];

  return [originUrl.origin];
}

/** Client: always call auth on the site the user opened. Server: use env. */
export function getAuthClientBaseURL(): string {
  if (typeof window !== "undefined") {
    return window.location.origin;
  }
  return (
    process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "") ||
    process.env.BETTER_AUTH_URL?.replace(/\/$/, "") ||
    "http://localhost:3000"
  );
}
