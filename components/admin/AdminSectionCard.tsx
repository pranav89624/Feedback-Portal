import { ReactNode } from "react";

export type AdminSectionCardProps = {
  id: string;
  title: string;
  eyebrow?: string;
  description?: string;
  children: ReactNode;
};

export function AdminSectionCard({ id, title, eyebrow, description, children }: AdminSectionCardProps) {
  return (
    <section id={id} className="scroll-mt-24">
      <div className="rounded-3xl border border-white/10 bg-white/10 p-8 shadow-[0_45px_110px_-50px_rgba(129,140,248,0.6)] backdrop-blur-2xl">
        <header className="mb-6 space-y-2">
          {eyebrow ? (
            <p className="text-xs uppercase tracking-[0.35em] text-white/60">{eyebrow}</p>
          ) : null}
          <h2 className="text-3xl font-semibold text-white">{title}</h2>
          {description ? <p className="text-sm text-white/60">{description}</p> : null}
        </header>
        {children}
      </div>
    </section>
  );
}
