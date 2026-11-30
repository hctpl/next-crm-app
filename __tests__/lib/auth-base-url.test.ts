import {
  getBetterAuthTrustedOrigins,
  getRequestTrustedOrigins,
  inferPlatformParentDomain,
  platformTrustedOriginPatterns,
} from "@/lib/auth-base-url";

const ORIGINAL_ENV = process.env;

beforeEach(() => {
  process.env = { ...ORIGINAL_ENV };
});

afterEach(() => {
  process.env = ORIGINAL_ENV;
});

describe("getBetterAuthTrustedOrigins", () => {
  it("includes wildcard origins for inferred platform domain", () => {
    process.env.BETTER_AUTH_URL = "https://crm.vensailabs.in";
    delete process.env.BETTER_AUTH_TRUSTED_ORIGINS;
    const origins = getBetterAuthTrustedOrigins();
    expect(origins).toContain("https://*.vensailabs.in");
    expect(origins).toContain("https://crm.vensailabs.in");
  });

  it("honours explicit BETTER_AUTH_TRUSTED_ORIGINS", () => {
    process.env.BETTER_AUTH_URL = "https://crm.vensailabs.in";
    process.env.BETTER_AUTH_TRUSTED_ORIGINS = "https://democrm.vensailabs.in";
    expect(getBetterAuthTrustedOrigins()).toContain("https://democrm.vensailabs.in");
  });
});

describe("getRequestTrustedOrigins", () => {
  it("trusts origin when it matches the request Host header", () => {
    const request = new Request("https://democrm.vensailabs.in/api/auth/sign-in/email", {
      method: "POST",
      headers: {
        host: "democrm.vensailabs.in",
        origin: "https://democrm.vensailabs.in",
      },
    });
    expect(getRequestTrustedOrigins(request)).toEqual(["https://democrm.vensailabs.in"]);
  });

  it("rejects origin that does not match Host", () => {
    const request = new Request("https://democrm.vensailabs.in/api/auth/sign-in/email", {
      method: "POST",
      headers: {
        host: "democrm.vensailabs.in",
        origin: "https://evil.example",
      },
    });
    expect(getRequestTrustedOrigins(request)).toEqual([]);
  });

  it("returns empty when Better Auth calls trustedOrigins without a request", () => {
    expect(getRequestTrustedOrigins(undefined)).toEqual([]);
  });
});

describe("inferPlatformParentDomain", () => {
  it("uses NEXT_PUBLIC_PLATFORM_DOMAIN when set", () => {
    process.env.NEXT_PUBLIC_PLATFORM_DOMAIN = "vensailabs.in";
    expect(inferPlatformParentDomain()).toBe("vensailabs.in");
  });

  it("builds wildcards for subdomains", () => {
    expect(platformTrustedOriginPatterns("vensailabs.in")).toEqual([
      "https://*.vensailabs.in",
      "http://*.vensailabs.in",
    ]);
  });
});