import { auth } from "@/lib/auth";
import { toNextJsHandler } from "better-auth/next-js";
import { NextResponse } from "next/server";
import { authRateLimit, clientKey, isCredentialPath } from "@/lib/rate-limit";

const { POST: handleAuthPost, GET } = toNextJsHandler(auth);

export async function POST(request: Request) {
  const { pathname } = new URL(request.url);
  if (isCredentialPath(pathname)) {
    const limited = authRateLimit(`auth:${clientKey(request)}`);
    if (!limited.ok) {
      return NextResponse.json(
        { message: limited.message },
        { status: 429, headers: { "Retry-After": String(Math.ceil(limited.retryAfterMs / 1000)) } },
      );
    }
  }
  return handleAuthPost(request);
}

export { GET };
