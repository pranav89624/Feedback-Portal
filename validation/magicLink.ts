import { z } from "zod";

const ALLOWED_DOMAINS = new Set([
  "gmail.com",
  "googlemail.com",
  "outlook.com",
  "outlook.in",
  "outlook.co.uk",
  "hotmail.com",
  "hotmail.co.uk",
  "live.com",
  "live.in",
  "yahoo.com",
  "yahoo.co.in",
  "yahoo.co.uk",
  "zoho.com",
  "zoho.in",
  "icloud.com",
  "me.com",
  "proton.me",
  "aol.com",
  "gmx.com",
  "gmx.de",
]);

export function isAllowedEmailDomain(email: string): boolean {
  const domain = email.split("@").pop();
  if (!domain) {
    return false;
  }
  const normalizedDomain = domain.toLowerCase();
  return ALLOWED_DOMAINS.has(normalizedDomain);
}

export const magicLinkSchema = z
  .object({
    email: z
      .string()
      .trim()
      .min(1, "Email address is required.")
      .toLowerCase()
      .email("Please provide a valid email address.")
      .refine(isAllowedEmailDomain, {
        message: "Please use an approved email provider (e.g., Gmail, Outlook, Yahoo, Zoho).",
      }),
  })
  .strict();

export type MagicLinkSchema = typeof magicLinkSchema;
export type MagicLinkPayload = z.infer<typeof magicLinkSchema>;
