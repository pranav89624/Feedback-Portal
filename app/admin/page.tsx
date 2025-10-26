import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/session";
import { listMagicLinkRequests } from "@/lib/admin/magicLinkRequests";
import {
  listMagicLinkSessions,
  type MagicLinkSessionFilter,
  type MagicLinkSessionSortOption,
} from "@/lib/admin/magicLinkSessions";
import {
  MagicLinkRequestsPanel,
  type MagicLinkRequestRow,
} from "@/components/admin/MagicLinkRequestsPanel";
import {
  MagicLinkSessionsPanel,
  type MagicLinkSessionRow,
} from "@/components/admin/MagicLinkSessionsPanel";
import { AdminHeader, type AdminNavLink } from "@/components/admin/AdminHeader";
import { AdminSectionCard } from "@/components/admin/AdminSectionCard";

const NAV_LINKS: AdminNavLink[] = [
  { id: "requests", label: "Requests" },
  { id: "sessions", label: "Sessions" },
  { id: "analytics", label: "Analytics" },
];

export default async function AdminHomePage() {
  const session = await getAdminSession();

  if (!session.admin) {
    redirect("/admin/login");
  }

  let initialRequests: MagicLinkRequestRow[] = [];
  let initialError: string | null = null;
  let initialSessions: MagicLinkSessionRow[] = [];
  let sessionsError: string | null = null;

  try {
    const rows = await listMagicLinkRequests("newest");
    initialRequests = rows.map((row) => ({
      id: row.id,
      email: row.email,
      status: row.status,
      requestedAt: row.requestedAt.toISOString(),
    }));
  } catch (error) {
    console.error("Failed to load magic link requests", error);
    initialError = "Unable to load feedback requests right now.";
  }

  try {
    const sessions = await listMagicLinkSessions({ sort: "newest", filter: "all" });
    initialSessions = sessions.map((session) => ({
      id: session.id,
      email: session.email,
      status: session.status,
      requestStatus: session.requestStatus,
      createdAt: session.createdAt.toISOString(),
      expiresAt: session.expiresAt.toISOString(),
      usedAt: session.usedAt ? session.usedAt.toISOString() : null,
    }));
  } catch (error) {
    console.error("Failed to load magic link sessions", error);
    sessionsError = "Unable to load sessions right now.";
  }

  return (
    <main className="flex min-h-screen flex-col gap-10 bg-slate-950 pb-16 text-white">
      <AdminHeader navLinks={NAV_LINKS} />

      <div className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-4">
        <AdminSectionCard
          id="requests"
          eyebrow="Admin Control"
          title="Magic Link Requests"
          description="Review incoming feedback link requests and manage delivery."
        >
          <MagicLinkRequestsPanel
            initialRequests={initialRequests}
            initialSort="newest"
            initialError={initialError}
          />
        </AdminSectionCard>

        <AdminSectionCard
          id="sessions"
          title="Sessions"
          description="Monitor every feedback access link issued to learners."
        >
          <MagicLinkSessionsPanel
            initialSessions={initialSessions}
            initialSort={"newest" satisfies MagicLinkSessionSortOption}
            initialFilter={"all" satisfies MagicLinkSessionFilter}
            initialError={sessionsError}
          />
        </AdminSectionCard>

        <AdminSectionCard
          id="analytics"
          title="Analytics & Insights"
          description="Will be available soon."
        >
          <div className="rounded-2xl border border-white/10 bg-white/5 p-6 text-sm text-white/70">
            Analytics widgets will appear here over time.
          </div>
        </AdminSectionCard>
      </div>
    </main>
  );
}
