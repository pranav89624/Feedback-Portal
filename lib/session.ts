import { cookies } from "next/headers";
import { getIronSession } from "iron-session";
import type { SessionOptions } from "iron-session";

type ResponseCookie = {
  name: string;
  value: string;
  expires?: Date | number;
  httpOnly?: boolean;
  maxAge?: number;
  sameSite?: "lax" | "strict" | "none";
  secure?: boolean;
  path?: string;
  domain?: string;
  priority?: "low" | "medium" | "high";
};

type CookieSetter = {
  (name: string, value: string, cookie?: Partial<ResponseCookie>): void;
  (options: ResponseCookie): void;
};

type CookieStore = {
  get: (name: string) => { name: string; value: string } | undefined;
  set: CookieSetter;
};

const sessionSecret = process.env.SESSION_SECRET;

if (!sessionSecret) {
  throw new Error("SESSION_SECRET environment variable is not set");
}

export type AdminSession = {
  admin?: boolean;
};

export const sessionOptions: SessionOptions = {
  password: sessionSecret,
  cookieName: "feedback_admin_session",
  ttl: 60 * 60, // 1 hour
  cookieOptions: {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
  },
};

export async function getAdminSession() {
  const cookieStore = (await cookies()) as unknown as CookieStore;
  return getIronSession<AdminSession>(cookieStore, sessionOptions);
}

export async function getAdminSessionFromCookies(cookieStore: CookieStore) {
  return getIronSession<AdminSession>(cookieStore, sessionOptions);
}
