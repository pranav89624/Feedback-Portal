"use client";

import { FormEvent, useCallback, useState  } from "react";
import { Button } from "./Button";
import Turnstile from "react-turnstile";

interface RequestMagicLinkModalProps {
  isOpen: boolean;
  email: string;
  onEmailChange: (value: string) => void;
  onClose: () => void;
  onRequest: (email: string, token: string) => Promise<void> | void;
  isSubmitting: boolean;
  feedbackMessage?: string;
  feedbackTone?: "success" | "error";
}

export function RequestMagicLinkModal({
  isOpen,
  email,
  onEmailChange,
  onClose,
  onRequest,
  isSubmitting,
  feedbackMessage,
  feedbackTone,
}: RequestMagicLinkModalProps) {
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

  const handleSubmit = useCallback(
    async (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      if (!captchaToken) return;
      try {
        await onRequest(email.trim(), captchaToken);
      } finally {
        setCaptchaToken(null);
        if (typeof window !== "undefined") {
          try {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const w = window as any;
            if (w.turnstile && typeof w.turnstile.reset === "function") {
              w.turnstile.reset();
            }
          } catch (err) {
           console.warn("Turnstile reset failed", err);
          }
        }
      }
    },
    [email, onRequest, captchaToken]
  );

  if (!isOpen) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 px-6 py-10 backdrop-blur"
      role="dialog"
      aria-modal="true"
    >
      <div className="relative w-full max-w-md rounded-3xl border border-white/10 bg-slate-950/90 p-8 shadow-[0_50px_140px_-45px_rgba(59,130,246,0.65)]">
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 rounded-full border border-white/10 bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-white/70 transition hover:border-white/30 hover:text-white"
        >
          Close
        </button>
        <div className="space-y-6">
          <div className="space-y-2 text-center">
            <h2 className="text-2xl font-semibold text-white">Request Magic Link</h2>
            <p className="text-sm text-white/70">
              Pop in the email where we should send your access link.
            </p>
          </div>
          <form className="space-y-5" onSubmit={handleSubmit}>
            <label className="grid gap-2 text-left">
              <span className="text-xs font-semibold uppercase tracking-[0.16em] text-white/70">
                Email address
              </span>
              <input
                type="email"
                value={email}
                onChange={(event) => onEmailChange(event.target.value)}
                required
                placeholder="you@example.com"
                className="w-full rounded-2xl border border-white/10 bg-white/10 px-4 py-3 text-sm text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-blue-400"
              />
            </label>

            <div className="flex justify-center">
              {siteKey ? (
                <Turnstile
                  sitekey={siteKey}
                  onVerify={(token) => setCaptchaToken(token)}
                  onExpire={() => setCaptchaToken(null)}
                  theme="dark"
                />
              ) : (
                <p className="text-xs text-amber-300">reCAPTCHA/Turnstile not configured.</p>
              )}
            </div>
            
            {feedbackMessage ? (
              <p
                className={`text-sm ${
                  feedbackTone === "success" ? "text-emerald-300" : "text-rose-300"
                }`}
                role="status"
                aria-live="polite"
              >
                {feedbackMessage}
              </p>
            ) : null}

            <Button
              type="submit"
              label={isSubmitting ? "Requesting..." : "Request Link"}
              className="w-full justify-center"
              disabled={isSubmitting || !captchaToken || !siteKey}
            />
          </form>
        </div>
      </div>
    </div>
  );
}
