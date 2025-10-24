interface FeedbackAccessNoticeProps {
  title: string;
  description: string;
}

export function FeedbackAccessNotice({ title, description }: FeedbackAccessNoticeProps) {
  return (
    <section className="relative overflow-hidden rounded-3xl border border-white/10 bg-white/5 px-8 py-12 text-white shadow-[0_50px_140px_-60px_rgba(79,70,229,0.65)] backdrop-blur-2xl">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(79,70,229,0.25),_transparent_60%)]"
      />
      <div className="relative space-y-4">
        <p className="text-xs uppercase tracking-[0.28em] text-white/60">Access Restricted</p>
        <h2 className="text-3xl font-semibold">{title}</h2>
        <p className="max-w-2xl text-sm text-white/70">{description}</p>
      </div>
    </section>
  );
}
