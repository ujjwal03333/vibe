import { NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth-helpers";
import { chatRequestSchema, streamChatReply } from "@/lib/ai/chat";
import { createRateLimiter } from "@/lib/rate-limit";

// 20 messages per minute per user keeps a runaway client from burning tokens.
const chatRateLimit = createRateLimiter({ windowMs: 60_000, max: 20 });

export async function POST(request: Request) {
  const session = await getServerSession();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const limited = chatRateLimit(`chat:${session.user.id}`);
  if (!limited.ok) {
    return NextResponse.json({ error: limited.message }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Body must be JSON." }, { status: 400 });
  }

  const parsed = chatRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid request." },
      { status: 400 },
    );
  }

  try {
    return streamChatReply(parsed.data);
  } catch (error) {
    console.error("chat stream failed", error);
    return NextResponse.json({ error: "The model is unavailable. Try again." }, { status: 502 });
  }
}
