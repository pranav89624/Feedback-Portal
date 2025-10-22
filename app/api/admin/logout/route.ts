import { NextResponse } from "next/server";
import { requireAdminApiSession } from "@/lib/admin-auth";

export async function POST() {
  const { session, response } = await requireAdminApiSession();
  if (response) {
    return response;
  }

  session.destroy();
  return NextResponse.json({ success: true });
}
