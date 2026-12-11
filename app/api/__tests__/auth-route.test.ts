import { beforeEach, describe, expect, it, vi } from "vitest";

const handleAuthPost = vi.fn(async () => new Response("ok", { status: 200 }));

vi.mock("@/lib/auth", () => ({ auth: {} }));
vi.mock("better-auth/next-js", () => ({
  toNextJsHandler: () => ({ POST: handleAuthPost, GET: vi.fn() }),
}));

function post(path: string, ip: string) {
  return new Request(`http://localhost${path}`, {
    method: "POST",
    headers: { "x-forwarded-for": ip },
  });
}

describe("POST /api/auth/[...all]", () => {
  beforeEach(() => {
    vi.resetModules();
    handleAuthPost.mockClear();
  });

  it("returns 429 with Retry-After on the 6th sign-in attempt in a minute", async () => {
    const { POST } = await import("@/app/api/auth/[...all]/route");
    for (let i = 0; i < 5; i++) {
      expect((await POST(post("/api/auth/sign-in/email", "9.9.9.9"))).status).toBe(200);
    }
    const res = await POST(post("/api/auth/sign-in/email", "9.9.9.9"));
    expect(res.status).toBe(429);
    expect(Number(res.headers.get("Retry-After"))).toBeGreaterThan(0);
    expect(handleAuthPost).toHaveBeenCalledTimes(5);
  });

  it("shares the limit between sign-in and sign-up for one client", async () => {
    const { POST } = await import("@/app/api/auth/[...all]/route");
    for (let i = 0; i < 5; i++) await POST(post("/api/auth/sign-up/email", "8.8.8.8"));
    expect((await POST(post("/api/auth/sign-in/email", "8.8.8.8"))).status).toBe(429);
  });

  it("does not limit other auth endpoints", async () => {
    const { POST } = await import("@/app/api/auth/[...all]/route");
    for (let i = 0; i < 10; i++) {
      expect((await POST(post("/api/auth/sign-out", "7.7.7.7"))).status).toBe(200);
    }
  });
});
