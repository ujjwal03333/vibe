import { beforeEach, describe, expect, it, vi } from "vitest";

const getServerSession = vi.fn();
const where = vi.fn(async () => undefined);
const del = vi.fn(() => ({ where }));

vi.mock("@/lib/auth-helpers", () => ({ getServerSession }));
vi.mock("@/lib/db", () => ({ db: { delete: del } }));
vi.mock("@/lib/db/schema", () => ({ user: { id: "user.id" } }));
vi.mock("drizzle-orm", () => ({ eq: (col: unknown, val: unknown) => ({ col, val }) }));

const { POST } = await import("@/app/api/account/delete/route");

describe("POST /api/account/delete", () => {
  beforeEach(() => {
    getServerSession.mockReset();
    del.mockClear();
    where.mockClear();
  });

  it("rejects anonymous requests with 401 and deletes nothing", async () => {
    getServerSession.mockResolvedValue(null);
    const res = await POST(new Request("http://localhost/api/account/delete", { method: "POST" }));
    expect(res.status).toBe(401);
    expect(del).not.toHaveBeenCalled();
  });

  it("deletes only the signed-in user's row and redirects to sign-in", async () => {
    getServerSession.mockResolvedValue({ user: { id: "u_123" } });
    const res = await POST(new Request("http://localhost/api/account/delete", { method: "POST" }));
    expect(del).toHaveBeenCalledTimes(1);
    expect(where).toHaveBeenCalledWith({ col: "user.id", val: "u_123" });
    expect(res.status).toBe(303);
    expect(res.headers.get("location")).toBe("http://localhost/sign-in");
  });
});
