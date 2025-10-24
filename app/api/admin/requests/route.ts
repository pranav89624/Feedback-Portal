import { NextRequest, NextResponse } from "next/server";
import { requireAdminApiSession } from "@/lib/admin-auth";
import { listMagicLinkRequests, type MagicLinkSortOption } from "@/lib/admin/magicLinkRequests";

export async function GET(request: NextRequest) {
  const { response } = await requireAdminApiSession();
  if (response) {
    return response;
  }

  const sortParam = request.nextUrl.searchParams.get("sort") as MagicLinkSortOption | null;

  try {
    const requests = await listMagicLinkRequests(sortParam ?? undefined);
    return NextResponse.json({
      requests: requests.map((request) => ({
        id: request.id,
        email: request.email,
        status: request.status,
        requestedAt: request.requestedAt.toISOString(),
      })),
    });
  } catch (error) {
    console.error("Failed to load magic link requests", error);
    return NextResponse.json(
      { error: "Failed to load requests." },
      { status: 500 }
    );
  }
}
