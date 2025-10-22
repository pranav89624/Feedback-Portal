import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/session";

export default async function AdminHomePage() {
  const session = await getAdminSession();

  if (!session.admin) {
    redirect("/admin/login");
  }

  return (
    <main className="flex min-h-screen flex-col gap-6 bg-slate-950 px-6 py-12 text-white">
      <section className="mx-auto flex w-full max-w-5xl flex-col gap-4 rounded-3xl border border-white/10 bg-white/10 p-8 shadow-[0_45px_100px_-40px_rgba(129,140,248,0.6)] backdrop-blur-2xl">
        <header className="space-y-2">
          <p className="text-xs uppercase tracking-[0.35em] text-white/60">Admin Control</p>
          <h1 className="text-3xl font-semibold text-white">Pending Magic Link Requests</h1>
          <p className="text-sm text-white/60">
            Dashboard placeholder. Next step: list pending requests and allow sending links.
          </p>
        </header>

        <form action="/api/admin/logout" method="post" className="flex justify-end">
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm font-medium text-white transition hover:bg-white/20"
          >
            Log out
          </button>
        </form>
      </section>
    </main>
  );
}
