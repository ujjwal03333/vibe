/**
 * Security headers applied to every route from next.config.ts.
 *
 * The first version used `Content-Security-Policy: default-src 'self'`. That
 * blocks the inline scripts and styles Next.js emits for hydration and
 * next-themes, and the images served from Vercel Blob after upload. The policy
 * below keeps the same intent (same-origin by default, no framing, no plugins)
 * while allowing what the app needs. A nonce-based policy via middleware would
 * let us drop 'unsafe-inline' for scripts; that is a follow-up.
 */
const isDev = process.env.NODE_ENV !== "production";

export const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://*.public.blob.vercel-storage.com",
  "font-src 'self' data:",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

export const securityHeaders: { key: string; value: string }[] = [
  { key: "Content-Security-Policy", value: contentSecurityPolicy },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
];
