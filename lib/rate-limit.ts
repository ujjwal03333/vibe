/**
 * Fixed-window, in-memory rate limiter.
 *
 * Good enough for a single server instance or a demo. On serverless with many
 * instances each instance keeps its own counts, so swap the store for Redis
 * (e.g. Upstash) before relying on it in production.
 */
export type RateLimitResult = { ok: true } | { ok: false; message: string; retryAfterMs: number };

export interface RateLimiterOptions {
  windowMs: number;
  max: number;
  /** Injectable clock, used by tests. */
  now?: () => number;
}

export function createRateLimiter({ windowMs, max, now = Date.now }: RateLimiterOptions) {
  const hits = new Map<string, number[]>();

  return function rateLimit(key: string): RateLimitResult {
    const t = now();
    const recent = (hits.get(key) ?? []).filter((at) => t - at < windowMs);
    if (recent.length >= max) {
      hits.set(key, recent);
      const retryAfterMs = windowMs - (t - recent[0]!);
      return { ok: false, message: "Too many attempts. Try again in a minute.", retryAfterMs };
    }
    recent.push(t);
    hits.set(key, recent);
    return { ok: true };
  };
}

/** Same window and max for login and signup: 5 attempts per minute per client. */
export const authRateLimit = createRateLimiter({ windowMs: 60_000, max: 5 });

/**
 * Best-effort client key. x-forwarded-for is set by Vercel/most proxies; it can
 * be spoofed when the app is reachable without a proxy in front of it.
 */
export function clientKey(request: Request): string {
  return request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
}

/** True for the Better Auth endpoints that take credentials. */
export function isCredentialPath(pathname: string): boolean {
  return /\/(sign-in|sign-up)(\/|$)/.test(pathname);
}
