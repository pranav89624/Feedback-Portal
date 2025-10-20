"use client";

import { MouseEventHandler, useCallback } from "react";
import { Button } from "./Button";

interface HeroSectionProps {
  onRequestMagicLink?: () => void;
  className?: string;
}

export function HeroSection({ onRequestMagicLink, className }: HeroSectionProps) {
  const handleRequestMagicLink = useCallback<
    MouseEventHandler<HTMLButtonElement>
  >(
    (event) => {
      event.preventDefault();
      if (onRequestMagicLink) {
        onRequestMagicLink();
        return;
      }
      console.log("Magic link requested");
    },
    [onRequestMagicLink]
  );

  const highlights = [
    "No names, just honest insights",
    "Encrypted from submission to review",
    "Earn badges for detailed reflections",
  ];

  return (
    <section
      className={`relative flex flex-col items-center gap-10 overflow-hidden rounded-3xl border border-white/10 bg-white/10 px-8 py-16 text-center shadow-[0_45px_100px_-40px_rgba(79,70,229,0.6)] backdrop-blur-2xl sm:px-12 ${className ?? ""}`.trim()}
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(59,130,246,0.25),_transparent_55%)]" aria-hidden />
      <div className="pointer-events-none absolute -left-32 top-24 h-64 w-64 rounded-full bg-purple-500/25 blur-3xl" aria-hidden />
      <div className="pointer-events-none absolute -right-24 -top-20 h-56 w-56 rounded-full bg-blue-500/20 blur-3xl" aria-hidden />

      <div className="relative flex flex-col gap-4">
        <span className="mx-auto inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/10 px-4 py-1 text-xs font-medium uppercase tracking-[0.2em] text-white/70">
          Speak Freely
        </span>
        <h1 className="text-4xl font-semibold leading-snug text-white sm:text-5xl">
          Welcome to the
          <span className="block bg-gradient-to-r from-blue-300 via-cyan-200 to-purple-300 bg-clip-text text-transparent">
            Cloud & DevOps Training Feedback Portal
          </span>
        </h1>
        <p className="mx-auto max-w-2xl text-base text-slate-200/80 sm:text-lg">
          Drop the filters, keep the insights. Every response stays private,
          giving you the freedom to celebrate wins, highlight gaps, and guide the
          next wave of learners.
        </p>
      </div>

      <Button label="Request Magic Link" onClick={handleRequestMagicLink} />

      <ul className="relative grid w-full gap-4 text-left sm:grid-cols-3">
        {highlights.map((highlight) => (
          <li
            key={highlight}
            className="rounded-2xl border border-white/10 bg-white/5 px-5 py-4 text-sm text-slate-100/90 shadow-[0_20px_40px_-24px_rgba(59,130,246,0.7)]"
          >
            <span className="mr-2 inline-flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-tr from-blue-500 to-indigo-500 text-xs font-bold text-white">
              ★
            </span>
            {highlight}
          </li>
        ))}
      </ul>
    </section>
  );
}
