import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { unsealData } from "iron-session";
import { sessionOptions } from "@/lib/session";
import type { AdminSession } from "@/lib/session";

function buildLoginRedirect(request: NextRequest) {
  const loginUrl = new URL("/admin/login", request.url);
  const pathname = request.nextUrl.pathname;
  if (pathname && pathname !== "/admin/login") {
    loginUrl.searchParams.set("from", pathname);
  }
  return NextResponse.redirect(loginUrl);
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (!pathname.startsWith("/admin") || pathname.startsWith("/admin/login")) {
    return NextResponse.next();
  }

  const cookie = request.cookies.get(sessionOptions.cookieName);
  if (!cookie) {
    return buildLoginRedirect(request);
  }

  try {
    const payload = await unsealData<AdminSession>(cookie.value, {
      password: sessionOptions.password,
    });

    if (!payload || !payload.admin) {
      return buildLoginRedirect(request);
    }
  } catch {
    return buildLoginRedirect(request);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*"],
};
