import { NextRequest, NextResponse } from "next/server";

import { requireAdminApiSession } from "@/lib/admin-auth";
import {
  listMagicLinkSessions,
  type MagicLinkSessionFilter,
  type MagicLinkSessionSortOption,
} from "@/lib/admin/magicLinkSessions";

export async function GET(request: NextRequest) {
  const { response } = await requireAdminApiSession();
  if (response) {
    return response;
  }

  const searchParams = request.nextUrl.searchParams;
  const sortParam = searchParams.get("sort") as MagicLinkSessionSortOption | null;
  const filterParam = searchParams.get("status") as MagicLinkSessionFilter | null;

  try {
    const sessions = await listMagicLinkSessions({
      sort: sortParam ?? undefined,
      filter: filterParam ?? undefined,
    });

    return NextResponse.json({
      sessions: sessions.map((session) => ({
        id: session.id,
        email: session.email,
        status: session.status,
        requestStatus: session.requestStatus,
        createdAt: session.createdAt.toISOString(),
        expiresAt: session.expiresAt.toISOString(),
        usedAt: session.usedAt ? session.usedAt.toISOString() : null,
      })),
    });
  } catch (error) {
    console.error("Failed to load magic link sessions", error);
    return NextResponse.json({ error: "Failed to load sessions." }, { status: 500 });
  }
}
