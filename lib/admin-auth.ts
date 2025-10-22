import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/session";

export async function requireAdminApiSession() {
  const session = await getAdminSession();
  if (!session.admin) {
    return {
      session,
      response: NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
    } as const;
  }

  return { session, response: null } as const;
}
