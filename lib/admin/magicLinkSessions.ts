import { FilterQuery } from "mongoose";

import { connectToDatabase } from "@/lib/db";
import { MagicLinkToken, type MagicLinkTokenDocument } from "@/models/MagicLinkToken";
import { MagicLinkRequest, type MagicLinkRequestDocument } from "@/models/MagicLinkRequest";

type MagicLinkSessionStatus = "active" | "consumed" | "expired";

type MagicLinkSessionSortOption = "newest" | "oldest" | "expiringSoon" | "expiringLatest";

type MagicLinkSessionFilter = "all" | MagicLinkSessionStatus;

export interface AdminMagicLinkSession {
  id: string;
  email: string;
  requestStatus: MagicLinkRequestDocument["status"];
  status: MagicLinkSessionStatus;
  createdAt: Date;
  expiresAt: Date;
  usedAt: Date | null;
}

function resolveStatus(token: { used: boolean; expiresAt: Date }): MagicLinkSessionStatus {
  if (token.used) {
    return "consumed";
  }

  if (token.expiresAt <= new Date()) {
    return "expired";
  }

  return "active";
}

function buildQuery(filter: MagicLinkSessionFilter): FilterQuery<MagicLinkTokenDocument> {
  const now = new Date();

  switch (filter) {
    case "active":
      return { used: false, expiresAt: { $gt: now } };
    case "consumed":
      return { used: true };
    case "expired":
      return { used: false, expiresAt: { $lte: now } };
    case "all":
    default:
      return {};
  }
}

function buildSort(sort: MagicLinkSessionSortOption): Record<string, 1 | -1> {
  switch (sort) {
    case "oldest":
      return { createdAt: 1 };
    case "expiringSoon":
      return { expiresAt: 1 };
    case "expiringLatest":
      return { expiresAt: -1 };
    case "newest":
    default:
      return { createdAt: -1 };
  }
}

interface ListMagicLinkSessionsOptions {
  filter?: MagicLinkSessionFilter;
  sort?: MagicLinkSessionSortOption;
}

interface MagicLinkTokenLean {
  _id: unknown;
  requestId: MagicLinkRequestDocument | null;
  used: boolean;
  expiresAt: Date;
  createdAt: Date;
  usedAt?: Date | null;
}

export async function listMagicLinkSessions({
  filter = "all",
  sort = "newest",
}: ListMagicLinkSessionsOptions = {}): Promise<AdminMagicLinkSession[]> {
  await connectToDatabase();

  const documents = await MagicLinkToken.find(buildQuery(filter))
    .sort(buildSort(sort))
    .populate<{ requestId: MagicLinkRequestDocument | null }>({
      path: "requestId",
      model: MagicLinkRequest,
      select: ["email", "status"],
    })
    .lean<MagicLinkTokenLean[]>();

  return documents.map((doc) => {
    const sessionStatus = resolveStatus({ used: doc.used, expiresAt: doc.expiresAt });

    return {
      id: String(doc._id),
      email: doc.requestId?.email ?? "Unknown",
      requestStatus: doc.requestId?.status ?? "pending",
      status: sessionStatus,
      createdAt: new Date(doc.createdAt),
      expiresAt: new Date(doc.expiresAt),
      usedAt: doc.usedAt ? new Date(doc.usedAt) : null,
    } satisfies AdminMagicLinkSession;
  });
}

export type { MagicLinkSessionStatus, MagicLinkSessionSortOption, MagicLinkSessionFilter };
