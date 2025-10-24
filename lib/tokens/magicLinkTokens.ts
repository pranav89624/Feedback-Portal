import { randomBytes, createHash } from "crypto";
import { Types } from "mongoose";
import { connectToDatabase } from "@/lib/db";
import { MagicLinkToken, type MagicLinkTokenDocument } from "@/models/MagicLinkToken";

const TOKEN_BYTE_LENGTH = 32;

export interface CreatedMagicLinkToken {
  token: string;
  tokenDocument: MagicLinkTokenDocument;
}

export async function createMagicLinkToken(requestId: string, expiresInHours: number): Promise<CreatedMagicLinkToken> {
  await connectToDatabase();

  const rawToken = randomBytes(TOKEN_BYTE_LENGTH).toString("hex");
  const tokenHash = hashToken(rawToken);
  const expiresAt = new Date(Date.now() + expiresInHours * 60 * 60 * 1000);

  const tokenDocument = await MagicLinkToken.create({
    requestId: new Types.ObjectId(requestId),
    tokenHash,
    expiresAt,
    used: false,
  });

  return { token: rawToken, tokenDocument };
}

export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export async function findValidMagicLinkToken(rawToken: string): Promise<MagicLinkTokenDocument | null> {
  await connectToDatabase();

  const tokenHash = hashToken(rawToken);

  return MagicLinkToken.findOne({
    tokenHash,
    used: false,
    expiresAt: { $gt: new Date() },
  }).exec();
}

export async function consumeMagicLinkToken(rawToken: string): Promise<MagicLinkTokenDocument | null> {
  await connectToDatabase();

  const tokenHash = hashToken(rawToken);

  return MagicLinkToken.findOneAndUpdate(
    {
      tokenHash,
      used: false,
      expiresAt: { $gt: new Date() },
    },
    {
      $set: {
        used: true,
        usedAt: new Date(),
      },
    },
    {
      new: true,
    }
  ).exec();
}

export async function deleteMagicLinkTokenById(tokenId: string): Promise<void> {
  await connectToDatabase();
  await MagicLinkToken.findByIdAndDelete(tokenId).exec();
}
