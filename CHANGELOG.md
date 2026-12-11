# Changelog (fork)

Changes on top of upstream `brijr/vibe` at `a0756f2` (2026-04-10).

## 2026-12-12
- Moved the rate limiter to `lib/rate-limit.ts` (injectable clock, exact credential-path match, `Retry-After`).
- Fixed the CSP so Next.js hydration, next-themes and Vercel Blob images work; added `object-src`, `frame-ancestors`, `form-action`, `base-uri` and `Referrer-Policy`.
- Added 21 Vitest tests (security fixes and chat).
- Added `/chat`, a streaming AI SDK chat route and page with validation, auth and rate limiting.
- New README; the upstream README moved to `UPSTREAM_README.md`.

## 2026-10-03 to 2026-10-04
- Rate limiting for sign-in and sign-up.
- CSP, HSTS, frame and nosniff headers.
- Account data deletion.
- robots.txt.
