import { connectToDatabase } from "@/lib/db";
import { MagicLinkRequest } from "@/models/MagicLinkRequest";

type MagicLinkStatus = "pending" | "sent";

export type MagicLinkSortOption = "newest" | "oldest" | "pending" | "sent";

export interface AdminMagicLinkRequest {
  id: string;
  email: string;
  status: MagicLinkStatus;
  requestedAt: Date;
}

function buildSort(sort: MagicLinkSortOption | undefined): Record<string, 1 | -1> {
  switch (sort) {
    case "oldest":
      return { requestedAt: 1 };
    case "pending":
      return { status: 1, requestedAt: -1 };
    case "sent":
      return { status: -1, requestedAt: -1 };
    case "newest":
    default:
      return { requestedAt: -1 };
  }
}

export async function listMagicLinkRequests(sort?: MagicLinkSortOption): Promise<AdminMagicLinkRequest[]> {
  await connectToDatabase();

  const documents = await MagicLinkRequest.find()
    .sort(buildSort(sort))
    .lean<{ _id: unknown; email: string; status: MagicLinkStatus; requestedAt: Date }[]>();

  return documents.map((doc) => ({
    id: String(doc._id),
    email: doc.email,
    status: doc.status,
    requestedAt: new Date(doc.requestedAt),
  }));
}
