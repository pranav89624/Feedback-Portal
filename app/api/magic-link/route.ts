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

const TURNSTILE_SECRET_KEY = process.env.TURNSTILE_SECRET_KEY;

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

  let body: { email?: string; turnstileToken?: string } | undefined;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid request body." },
      { status: 400 }
    );
  }

  const { email, turnstileToken } = body || {};

  if (!TURNSTILE_SECRET_KEY) {
    console.error("TURNSTILE_SECRET_KEY is not configured on the server.");
    return NextResponse.json(
      { error: "Server misconfiguration: CAPTCHA secret not configured." },
      { status: 500 }
    );
  }

  if (!turnstileToken) {
    return NextResponse.json(
      { error: "CAPTCHA verification missing or invalid." },
      { status: 400 }
    );
  }

  try {
    const formData = new URLSearchParams();
    formData.append("secret", TURNSTILE_SECRET_KEY);
    formData.append("response", turnstileToken);

    const captchaResponse = await fetch(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      {
        method: "POST",
        body: formData,
      }
    );

    const captchaData = await captchaResponse.json();

    if (!captchaData.success) {
      console.error("Turnstile verification failed:", captchaData);
      return NextResponse.json(
        { error: "CAPTCHA verification failed. Please try again." },
        { status: 403 }
      );
    }
  } catch (err) {
    console.error("Error verifying Turnstile token:", err);
    return NextResponse.json(
      { error: "Unable to verify CAPTCHA. Please try again later." },
      { status: 500 }
    );
  }

  const validationResult = magicLinkSchema.safeParse({ email });
  if (!validationResult.success) {
    const issue = validationResult.error.issues[0];
    return NextResponse.json(
      { error: issue?.message ?? "Invalid email address." },
      { status: 400 }
    );
  }

  const normalizedEmail = validationResult.data.email.toLowerCase();

  try {
    await connectToDatabase();

    const existingRequest = await MagicLinkRequest.findOne({
      email: normalizedEmail,
    });

    if (existingRequest?.status === "pending") {
      return NextResponse.json(
        {
          error:
            "We already have your request on file. Please hang tight while the admin team reviews it.",
        },
        { status: 409, headers: rateLimitHeaders }
      );
    }

    if (existingRequest?.status === "sent") {
      return NextResponse.json(
        {
          error:
            "Your feedback link was already sent. Please check your inbox (and spam folder) for the email.",
        },
        { status: 409, headers: rateLimitHeaders }
      );
    }

    await MagicLinkRequest.create({
      email: normalizedEmail,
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
      message:
        "Your request has been received. You'll get a feedback link soon in your email inbox after admin review.",
    },
    { status: 201, headers: rateLimitHeaders }
  );
}
