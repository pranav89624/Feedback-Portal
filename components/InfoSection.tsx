const tiles = [
  {
    title: "Fire off hot takes",
    description:
      "Drop your raw thoughts without worrying about who hears them first.",
  },
  {
    title: "Spotlight the gaps to fix",
    description:
      "Flag modules, labs, or pacing that could use for improvement.",
  },
  {
    title: "Boost what works",
    description:
      "Shout out facilitators, formats, and moments that made the journey click.",
  },
];

export function InfoSection() {
  return (
    <section className="flex w-full flex-col gap-10 text-center">
      <div className="mx-auto max-w-3xl space-y-4">
        <h2 className="text-2xl font-semibold text-white sm:text-3xl">
          Why this portal exists
        </h2>
        <p className="text-base text-slate-200/80 sm:text-lg">
          This portal is designed to collect honest feedback for the Cloud & DevOps Training program. Your responses are completely anonymous and secure, so you can focus on what matters: Submit your honest and ruthless feedback about the training session.
        </p>
      </div>

      <div className="grid gap-4 text-left sm:grid-cols-3">
        {tiles.map((tile) => (
          <article
            key={tile.title}
            className="flex flex-col gap-2 rounded-2xl border border-white/10 bg-white/5 p-6 text-slate-100 shadow-[0_15px_50px_-30px_rgba(129,140,248,0.65)]"
          >
            <h3 className="text-lg font-semibold text-white/90">
              {tile.title}
            </h3>
            <p className="text-sm text-slate-200/80">{tile.description}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
