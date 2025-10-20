"use client";

interface FeedbackHeaderProps {
  className?: string;
}

export function FeedbackHeader({ className }: FeedbackHeaderProps) {
  return (
    <header
      className={`relative overflow-hidden rounded-3xl border border-white/10 bg-white/10 px-8 py-14 shadow-[0_45px_100px_-45px_rgba(56,189,248,0.8)] backdrop-blur-2xl sm:px-12 ${
        className ?? ""
      }`.trim()}
    >
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_left,_rgba(56,189,248,0.25),_transparent_60%)]"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute -top-24 right-0 h-64 w-64 rounded-full bg-cyan-500/20 blur-3xl"
        aria-hidden
      />

      <div className="relative flex flex-col gap-6 text-left text-white">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="inline-flex items-center gap-3 rounded-full border border-white/10 bg-white/10 px-4 py-1 text-xs font-semibold uppercase tracking-[0.25em] text-white/80">
            Feedback Session
          </div>
        </div>
        <div className="space-y-3">
          <h1 className="text-3xl font-semibold leading-tight sm:text-4xl">
            Share your unfiltered thoughts on the Cloud & DevOps Training
          </h1>
          <p className="max-w-2xl text-base text-slate-200/85 sm:text-lg">
            Your answers matter. Nothing is tied back to you, so lean into
            honesty, call out what worked, and what felt wrong.
          </p>
          
        <h2 className="text-2xl font-semibold text-white">
          Make your feedback land
        </h2>
        <p className="text-sm text-slate-200/80">
          Anonymous doesn&apos;t mean vague. Provide constructive feedback and even if you have to criticize, do constructive criticism.
        </p>
        </div>
      </div>
    </header>
  );
}
