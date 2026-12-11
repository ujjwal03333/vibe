import { beforeEach, describe, expect, it, vi } from "vitest";
import { MockLanguageModelV3, convertArrayToReadableStream } from "ai/test";
import { chatRequestSchema, streamChatReply } from "@/lib/ai/chat";

function mockModel(parts: string[]) {
  return new MockLanguageModelV3({
    doStream: async () => ({
      stream: convertArrayToReadableStream([
        { type: "text-start", id: "t1" },
        ...parts.map((delta) => ({ type: "text-delta" as const, id: "t1", delta })),
        { type: "text-end", id: "t1" },
        {
          type: "finish",
          finishReason: { unified: "stop", raw: "stop" },
          usage: {
            inputTokens: { total: 3, noCache: 3, cacheRead: 0, cacheWrite: 0 },
            outputTokens: { total: parts.length, text: parts.length, reasoning: 0 },
          },
        },
      ]),
    }),
  });
}

describe("streamChatReply", () => {
  it("streams the model's text deltas as a plain-text response", async () => {
    const res = streamChatReply(
      { messages: [{ role: "user", content: "hi" }] },
      mockModel(["Hel", "lo", "!"]),
    );
    expect(res.headers.get("content-type")).toMatch(/text\/plain/);
    expect(await res.text()).toBe("Hello!");
  });
});

describe("chatRequestSchema", () => {
  it("requires the last message to come from the user", () => {
    const r = chatRequestSchema.safeParse({
      messages: [{ role: "assistant", content: "hello" }],
    });
    expect(r.success).toBe(false);
  });
  it("rejects empty and oversized messages", () => {
    expect(chatRequestSchema.safeParse({ messages: [{ role: "user", content: "  " }] }).success).toBe(false);
    expect(
      chatRequestSchema.safeParse({ messages: [{ role: "user", content: "x".repeat(4_001) }] }).success,
    ).toBe(false);
  });
});

const getServerSession = vi.fn();
vi.mock("@/lib/auth-helpers", () => ({ getServerSession }));

describe("POST /api/chat", () => {
  beforeEach(() => {
    vi.resetModules();
    getServerSession.mockReset();
  });

  const req = (body: string) =>
    new Request("http://localhost/api/chat", { method: "POST", body });

  it("returns 401 without a session", async () => {
    getServerSession.mockResolvedValue(null);
    const { POST } = await import("@/app/api/chat/route");
    expect((await POST(req("{}"))).status).toBe(401);
  });

  it("returns 400 for invalid JSON or an invalid body", async () => {
    getServerSession.mockResolvedValue({ user: { id: "u1" } });
    const { POST } = await import("@/app/api/chat/route");
    expect((await POST(req("not json"))).status).toBe(400);
    expect((await POST(req(JSON.stringify({ messages: [] })))).status).toBe(400);
  });

  it("returns 429 after 20 messages in a minute", async () => {
    getServerSession.mockResolvedValue({ user: { id: "u2" } });
    const { POST } = await import("@/app/api/chat/route");
    for (let i = 0; i < 20; i++) await POST(req("{}"));
    expect((await POST(req("{}"))).status).toBe(429);
  });
});
