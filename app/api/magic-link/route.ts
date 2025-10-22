import { NextRequest, NextResponse } from "next/server";
import rateLimit from "next-rate-limit";

import { connectToDatabase } from "@/lib/db";
import { MagicLinkRequest } from "@/models/MagicLinkRequest";
import { magicLinkSchema } from "@/validation/magicLink";

const limiter = rateLimit({
  uniqueTokenPerInterval: 500,
  interval: 10 * 60 * 1000,
});

const MAX_REQUESTS_PER_WINDOW = 5;

export async function POST(request: NextRequest): Promise<NextResponse> {
  let rateLimitHeaders: Headers | undefined;
  try {
    rateLimitHeaders = limiter.checkNext(request, MAX_REQUESTS_PER_WINDOW);
  } catch {
    return NextResponse.json(
      { error: "Too many requests. Please wait a bit before trying again." },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid request body." },
      { status: 400 }
    );
  }

  const validationResult = magicLinkSchema.safeParse(body);
  if (!validationResult.success) {
    const issue = validationResult.error.issues[0];
    return NextResponse.json(
      { error: issue?.message ?? "Invalid email address." },
      { status: 400 }
    );
  }

  const { email } = validationResult.data;

  try {
    await connectToDatabase();
    await MagicLinkRequest.create({
      email,
      status: "pending",
      requestedAt: new Date(),
    });
  } catch (error) {
    console.error("Failed to record magic link request", error);
    return NextResponse.json(
      { error: "Failed to submit request. Please try again." },
      { status: 500 }
    );
  }

  return NextResponse.json(
    {
      success: true,
      message: "Your request has been received. You'll get a feedback link soon.",
    },
    {
      status: 201,
      headers: rateLimitHeaders,
    }
  );
}
