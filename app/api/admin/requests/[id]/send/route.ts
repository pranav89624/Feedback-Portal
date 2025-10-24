import { NextRequest, NextResponse } from "next/server";
import { Types } from "mongoose";
import { requireAdminApiSession } from "@/lib/admin-auth";
import { connectToDatabase } from "@/lib/db";
import { MagicLinkRequest } from "@/models/MagicLinkRequest";
import { createMagicLinkToken, deleteMagicLinkTokenById } from "@/lib/tokens/magicLinkTokens";
import { sendFeedbackLinkEmail } from "@/lib/email/sendFeedbackLinkEmail";

const TOKEN_EXPIRY_HOURS = 48;

export async function POST(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { response } = await requireAdminApiSession();
  if (response) {
    return response;
  }

  const baseUrl = process.env.NEXT_PUBLIC_APP_URL ?? process.env.APP_URL;
  if (!baseUrl) {
    console.error("Missing NEXT_PUBLIC_APP_URL or APP_URL environment variable for feedback link generation");
    return NextResponse.json(
      { error: "Feedback link base URL is not configured." },
      { status: 500 }
    );
  }

  const { id: requestId } = await params;

  if (!Types.ObjectId.isValid(requestId)) {
    return NextResponse.json({ error: "Invalid request id." }, { status: 400 });
  }

  await connectToDatabase();

  const requestDocument = await MagicLinkRequest.findById(requestId);

  if (!requestDocument) {
    return NextResponse.json({ error: "Request not found." }, { status: 404 });
  }

  if (requestDocument.status === "sent") {
    return NextResponse.json({ error: "Request already fulfilled." }, { status: 409 });
  }

  const { token, tokenDocument } = await createMagicLinkToken(requestDocument._id.toString(), TOKEN_EXPIRY_HOURS);

  let feedbackUrl: URL;
  try {
    feedbackUrl = new URL("/feedback", baseUrl);
  } catch (error) {
    console.error("Invalid base URL for feedback link", error);
    await deleteMagicLinkTokenById(tokenDocument.id);
    return NextResponse.json(
      { error: "Feedback link base URL is invalid." },
      { status: 500 }
    );
  }

  feedbackUrl.searchParams.set("token", token);

  try {
    await sendFeedbackLinkEmail({
      email: requestDocument.email,
      feedbackUrl: feedbackUrl.toString(),
      expiresAt: tokenDocument.expiresAt,
    });
  } catch (error) {
    console.error("Failed to send feedback link email", error);
    await deleteMagicLinkTokenById(tokenDocument.id);
    return NextResponse.json(
      { error: "Failed to send feedback link." },
      { status: 502 }
    );
  }

  requestDocument.status = "sent";
  await requestDocument.save();

  return NextResponse.json({
    request: {
      id: requestDocument._id.toString(),
      email: requestDocument.email,
      status: requestDocument.status,
      requestedAt: requestDocument.requestedAt.toISOString(),
    },
  });
}
