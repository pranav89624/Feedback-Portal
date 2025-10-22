import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcrypt";
import rateLimit from "next-rate-limit";
import { getAdminSession } from "@/lib/session";
import { adminLoginSchema } from "@/validation/adminLogin";

const INVALID_CREDENTIALS_MESSAGE = "Invalid credentials.";
const MAX_ATTEMPTS = 5;
const limiter = rateLimit({
  uniqueTokenPerInterval: 500,
  interval: 10 * 60 * 1000,
});

export async function POST(request: NextRequest) {
  let rateLimitHeaders: Headers | undefined;
  try {
    rateLimitHeaders = limiter.checkNext(request, MAX_ATTEMPTS);
  } catch {
    return NextResponse.json(
      { error: "Too many attempts. Please wait before trying again." },
      { status: 429 }
    );
  }

  if (!process.env.ADMIN_EMAIL || !process.env.ADMIN_PASSWORD_HASH) {
    return NextResponse.json(
      { error: "Admin credentials are not configured." },
      { status: 500 }
    );
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const validationResult = adminLoginSchema.safeParse(payload);
  if (!validationResult.success) {
    const issue = validationResult.error.issues[0];
    const message = issue?.message ?? "Invalid email or password.";
    return NextResponse.json(
      { error: message },
      { status: 400, headers: rateLimitHeaders }
    );
  }

  const { email, password } = validationResult.data;

  const session = await getAdminSession();

  if (session.admin) {
    return NextResponse.json(
      { success: true },
      { headers: rateLimitHeaders }
    );
  }

  const adminEmail = process.env.ADMIN_EMAIL.trim().toLowerCase();
  const adminPasswordHash = process.env.ADMIN_PASSWORD_HASH.trim();

  if (email !== adminEmail) {
    return NextResponse.json(
      { error: INVALID_CREDENTIALS_MESSAGE },
      { status: 401, headers: rateLimitHeaders }
    );
  }

  const isValidPassword = await bcrypt.compare(password, adminPasswordHash);
  if (!isValidPassword) {
    return NextResponse.json(
      { error: INVALID_CREDENTIALS_MESSAGE },
      { status: 401, headers: rateLimitHeaders }
    );
  }

  session.admin = true;
  await session.save();

  return NextResponse.json(
    { success: true },
    { headers: rateLimitHeaders }
  );
}
