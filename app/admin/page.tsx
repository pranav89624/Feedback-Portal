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
import {
  FeedbackResponsesPanel,
  type FeedbackSubmissionRow,
} from "@/components/admin/FeedbackResponsesPanel";
import { listFeedbackSubmissions } from "@/lib/admin/feedbackSubmissions";
import { AdminHeader, type AdminNavLink } from "@/components/admin/AdminHeader";
import { AdminSectionCard } from "@/components/admin/AdminSectionCard";

const NAV_LINKS: AdminNavLink[] = [
  { id: "requests", label: "Requests" },
  { id: "sessions", label: "Sessions" },
  { id: "responses", label: "Responses" },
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
  let initialResponses: FeedbackSubmissionRow[] = [];
  let responsesError: string | null = null;
  let responsesTotal = 0;
  const responsesPageSize = 2;
  let responsesPage = 1;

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

  try {
    const { submissions, total } = await listFeedbackSubmissions({
      sort: "newest",
      limit: responsesPageSize,
      skip: 0,
    });
    initialResponses = submissions.map((submission) => ({
      id: submission.id,
      submittedAt: submission.submittedAt.toISOString(),
      responses: submission.responses,
    }));
    responsesTotal = total;
    responsesPage = 1;
  } catch (error) {
    console.error("Failed to load feedback submissions", error);
    responsesError = "Unable to load feedback submissions right now.";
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
          id="responses"
          title="Feedback Responses"
          description="Review every submission without exposing who sent it."
        >
          <FeedbackResponsesPanel
            initialSubmissions={initialResponses}
            initialSort="newest"
            initialPage={responsesPage}
            initialPageSize={responsesPageSize}
            initialTotal={responsesTotal}
            initialError={responsesError}
          />
        </AdminSectionCard>
      </div>
    </main>
  );
}
