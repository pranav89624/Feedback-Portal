import { findValidMagicLinkToken } from "@/lib/tokens/magicLinkTokens";

export interface ValidatedFeedbackToken {
  requestId: string;
  expiresAt: Date;
}

export async function validateFeedbackToken(rawToken: string): Promise<ValidatedFeedbackToken | null> {
  if (!rawToken) {
    return null;
  }

  const tokenDocument = await findValidMagicLinkToken(rawToken);
  if (!tokenDocument) {
    return null;
  }

  return {
    requestId: tokenDocument.requestId.toString(),
    expiresAt: tokenDocument.expiresAt,
  };
}
