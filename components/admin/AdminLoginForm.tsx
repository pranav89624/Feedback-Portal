"use client";

import { FormEvent, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import axios from "axios";
import { toast } from "react-hot-toast";

interface MessageState {
  text: string;
  tone: "error" | "success";
}

export function AdminLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState<MessageState | null>(null);

  const destination = searchParams.get("from") ?? "/admin";

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setIsSubmitting(true);
    setMessage(null);
    const toastId = toast.loading("Verifying credentials…");

    try {
      await axios.post("/api/admin/login", {
        email,
        password,
      });

      setMessage({ text: "Welcome back! Redirecting...", tone: "success" });
      toast.success("Welcome back!", { id: toastId });
      router.replace(destination);
      router.refresh();
    } catch (error) {
      const fallback = "Invalid email or password.";
      if (axios.isAxiosError(error)) {
        const responseMessage = (error.response?.data as { error?: string })?.error;
        setMessage({ text: responseMessage ?? fallback, tone: "error" });
        toast.error(responseMessage ?? fallback, { id: toastId });
      } else {
        setMessage({ text: fallback, tone: "error" });
        toast.error(fallback, { id: toastId });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 px-6 py-12 text-white">
      <div className="w-full max-w-md space-y-8 rounded-3xl border border-white/10 bg-white/10 p-8 shadow-[0_45px_100px_-40px_rgba(79,70,229,0.6)] backdrop-blur-2xl">
        <header className="space-y-1 text-center">
          <p className="text-xs uppercase tracking-[0.4em] text-white/60">Admin Portal</p>
          <h1 className="text-3xl font-semibold">Sign in</h1>
          <p className="text-sm text-white/60">Restricted access. Authorized personnel only.</p>
        </header>

        <form className="space-y-5" onSubmit={handleSubmit}>
          <label className="grid gap-2">
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-white/60">Email</span>
            <input
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="w-full rounded-2xl border border-white/10 bg-white/10 px-4 py-3 text-sm text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-indigo-400"
            />
          </label>

          <label className="grid gap-2">
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-white/60">Password</span>
            <input
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="w-full rounded-2xl border border-white/10 bg-white/10 px-4 py-3 text-sm text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-indigo-400"
            />
          </label>

          {message ? (
            <p
              className={`text-sm ${message.tone === "success" ? "text-emerald-300" : "text-rose-300"}`}
              role="status"
            >
              {message.text}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-full bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500 px-6 py-3 text-sm font-semibold text-white shadow-[0_18px_40px_-15px_rgba(79,70,229,0.8)] transition-transform duration-200 hover:scale-[1.01] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? "Signing in..." : "Sign in"}
          </button>
        </form>
      </div>
    </main>
  );
}
