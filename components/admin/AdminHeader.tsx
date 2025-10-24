import { Button } from "@/components/Button";

const NAV_CONTAINER_CLASSES = "inline-flex min-w-max items-center gap-2 rounded-full border border-white/10 bg-white/5 px-2 py-1.5 shadow-inner";
const NAV_LINK_CLASSES = "whitespace-nowrap rounded-full px-4 py-1.5 text-sm font-medium text-white/70 transition hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-300 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900";

export type AdminNavLink = {
  id: string;
  label: string;
};

export function AdminHeader({ navLinks }: { navLinks: AdminNavLink[] }) {
  return (
    <header className="border-b border-white/10 bg-slate-900/70 shadow-[0_25px_45px_-30px_rgba(129,140,248,0.5)] backdrop-blur-xl">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-4 py-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="space-y-1">
          <p className="text-xs uppercase tracking-[0.35em] text-indigo-200/70">Admin Portal</p>
          <h1 className="text-2xl font-semibold text-white">Feedback Control Center</h1>
        </div>

        <div className="flex flex-col items-center gap-3 sm:flex-row sm:items-center sm:justify-end">
          <nav aria-label="Admin sections" className="-mx-4 overflow-x-auto pb-1 sm:mx-0 sm:pb-0">
            <ul className={NAV_CONTAINER_CLASSES}>
              {navLinks.map((link) => (
                <li key={link.id}>
                  <a href={`#${link.id}`} className={NAV_LINK_CLASSES}>
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <form action="/api/admin/logout" method="post" className="flex justify-end">
            <Button type="submit" label="Log out" className="w-full px-6 py-2 text-sm sm:w-auto sm:text-base" />
          </form>
        </div>
      </div>
    </header>
  );
}
