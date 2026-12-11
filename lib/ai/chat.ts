import { streamText, type LanguageModel, type ModelMessage } from "ai";
import { z } from "zod";

export const CHAT_MODEL = "anthropic/claude-sonnet-4.5";
export const CHAT_SYSTEM =
  "You are a concise assistant inside a SaaS dashboard. Answer in plain text.";

export const chatRequestSchema = z.object({
  messages: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().trim().min(1).max(4_000),
      }),
    )
    .min(1)
    .max(40)
    .refine((m) => m[m.length - 1]?.role === "user", {
      message: "The last message must be from the user.",
    }),
});

export type ChatRequest = z.infer<typeof chatRequestSchema>;

/**
 * Streams a reply as plain text. The model is injectable so tests can pass a
 * MockLanguageModelV3 and run without an API key; in the app it is the AI
 * Gateway model id above.
 */
export function streamChatReply(
  { messages }: ChatRequest,
  model: LanguageModel = CHAT_MODEL,
): Response {
  const result = streamText({
    model,
    system: CHAT_SYSTEM,
    messages: messages as ModelMessage[],
    maxOutputTokens: 1_024,
  });
  return result.toTextStreamResponse();
}
