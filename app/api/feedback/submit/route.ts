import { NextRequest, NextResponse } from "next/server";
import { feedbackSubmissionSchema } from "@/validation/feedbackSubmission";
import { consumeMagicLinkToken } from "@/lib/tokens/magicLinkTokens";
import { FeedbackSubmission } from "@/models/FeedbackSubmission";

export async function POST(request: NextRequest) {
  let parsedBody;

  try {
    const body = await request.json();
    parsedBody = feedbackSubmissionSchema.parse(body);
  } catch (error) {
    console.error("Invalid feedback submission payload", error);
    return NextResponse.json({ error: "Invalid submission payload." }, { status: 400 });
  }

  const tokenDocument = await consumeMagicLinkToken(parsedBody.token);

  if (!tokenDocument) {
    return NextResponse.json({ error: "Feedback link is invalid or has expired." }, { status: 400 });
  }

  try {
    await FeedbackSubmission.create({
      requestId: tokenDocument.requestId,
      ...parsedBody.responses,
    });
  } catch (error) {
    console.error("Failed to persist feedback submission", error);
    return NextResponse.json({ error: "Unable to store feedback right now." }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
