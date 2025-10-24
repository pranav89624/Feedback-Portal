import { NextRequest, NextResponse } from "next/server";
import { validateFeedbackToken } from "@/lib/feedback/validateFeedbackToken";

export async function GET(request: NextRequest) {
  const token = request.nextUrl.searchParams.get("token") ?? "";

  if (!token) {
    return NextResponse.json(
      { valid: false, error: "Missing token" },
      { status: 400 }
    );
  }

  const validated = await validateFeedbackToken(token);

  if (!validated) {
    return NextResponse.json({ valid: false }, { status: 404 });
  }

  return NextResponse.json({
    valid: true,
    expiresAt: validated.expiresAt.toISOString(),
  });
}
