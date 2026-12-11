# vibe (fork): security hardening and a streaming AI chat

This is a fork of **[brijr/vibe](https://github.com/brijr/vibe)** by Bridger Tower, a minimal Next.js 16 SaaS starter with Better Auth, Neon + Drizzle, the Vercel AI SDK and Vercel Blob. The starter itself is upstream work, and its original README is kept as [UPSTREAM_README.md](UPSTREAM_README.md) with full setup instructions.

My work in this fork closes security gaps I found in the starter and adds an AI chat feature with tests. Upstream has no license file, so this stays a fork and is not republished as a separate project.

## My changes

| Commit | Change |
|---|---|
| `2a9a7e5` | Rate-limit sign-in and sign-up: 5 attempts per minute per client, 429 response |
| `5a03aa1` | Security headers: CSP, HSTS, `X-Frame-Options: DENY`, `nosniff` |
| `1689e7a` | "Delete my data" in settings, backed by an authenticated `POST /api/account/delete` |
| `40f7667` | `public/robots.txt` |
| `418bfed` | Moved the limiter to `lib/rate-limit.ts` with an injectable clock; it now matches credential paths exactly and sends `Retry-After` |
| `5be48ea` | Fixed my own CSP: `default-src 'self'` alone blocked Next.js's inline hydration scripts and Blob images. Explicit sources added, plus `object-src 'none'`, `frame-ancestors 'none'` and `Referrer-Policy` |
| `62d8287` | Tests for the rate limiter, auth route (429 after 5, shared across sign-in and sign-up, other endpoints untouched), headers, account deletion (401 when anonymous, deletes only the caller's row) and robots.txt |
| `691f02b` | `/chat`: streaming chat on the AI SDK (`streamText`) with zod validation, session required, 20 messages per minute, and a client that renders the stream and can stop it. Tested with `MockLanguageModelV3`, so no API key is needed |

## Run

```bash
pnpm install
cp .env.example .env     # DATABASE_URL, BETTER_AUTH_SECRET, AI_GATEWAY_API_KEY, ...
pnpm db:push
pnpm dev
pnpm test                # 21 tests, no network or keys needed
pnpm lint && pnpm build
```

`pnpm build` needs `DATABASE_URL` set because the Neon client is created at import time; CI uses a placeholder URL for that.

## Known limits

- The rate limiter is in memory, so each serverless instance keeps its own counts. Use Redis (e.g. Upstash) for a real deployment.
- `x-forwarded-for` can be spoofed when the app is reachable without a proxy in front of it.
- The CSP still allows `'unsafe-inline'` scripts. A nonce-based policy set in middleware would remove that.
