import { describe, expect, it } from "vitest";
import { clientKey, createRateLimiter, isCredentialPath } from "@/lib/rate-limit";

describe("createRateLimiter", () => {
  it("allows up to max attempts in the window, then blocks", () => {
    const t = 0;
    const limit = createRateLimiter({ windowMs: 60_000, max: 5, now: () => t });
    for (let i = 0; i < 5; i++) expect(limit("ip").ok).toBe(true);
    const blocked = limit("ip");
    expect(blocked.ok).toBe(false);
    if (!blocked.ok) expect(blocked.retryAfterMs).toBe(60_000);
  });

  it("frees attempts once they leave the window", () => {
    let t = 0;
    const limit = createRateLimiter({ windowMs: 1_000, max: 1, now: () => t });
    expect(limit("ip").ok).toBe(true);
    t = 999;
    expect(limit("ip").ok).toBe(false);
    t = 1_000;
    expect(limit("ip").ok).toBe(true);
  });

  it("counts keys independently", () => {
    const limit = createRateLimiter({ windowMs: 1_000, max: 1, now: () => 0 });
    expect(limit("a").ok).toBe(true);
    expect(limit("b").ok).toBe(true);
    expect(limit("a").ok).toBe(false);
  });
});

describe("clientKey", () => {
  it("uses the first x-forwarded-for address", () => {
    const req = new Request("http://x", { headers: { "x-forwarded-for": "1.2.3.4, 10.0.0.1" } });
    expect(clientKey(req)).toBe("1.2.3.4");
  });
  it("falls back to 'local'", () => {
    expect(clientKey(new Request("http://x"))).toBe("local");
  });
});

describe("isCredentialPath", () => {
  it("matches Better Auth sign-in and sign-up endpoints only", () => {
    expect(isCredentialPath("/api/auth/sign-in/email")).toBe(true);
    expect(isCredentialPath("/api/auth/sign-up/email")).toBe(true);
    expect(isCredentialPath("/api/auth/sign-out")).toBe(false);
    expect(isCredentialPath("/api/auth/get-session")).toBe(false);
  });
});
