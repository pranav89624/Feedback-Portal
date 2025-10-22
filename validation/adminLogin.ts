import { z } from "zod";
import { isAllowedEmailDomain } from "@/validation/magicLink";

export const adminLoginSchema = z
  .object({
    email: z
      .string()
      .trim()
      .toLowerCase()
      .email("Please provide a valid email address.")
      .refine(isAllowedEmailDomain, {
        message: "Please use an approved email provider.",
      }),
    password: z
      .string()
      .min(1, "Password is required."),
  })
  .strict();

export type AdminLoginPayload = z.infer<typeof adminLoginSchema>;
