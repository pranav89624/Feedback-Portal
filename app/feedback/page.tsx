import type { Metadata } from "next";
import { Footer } from "@/components/Footer";
import { FeedbackForm } from "@/components/feedback/FeedbackForm";
import { FeedbackHeader } from "@/components/feedback/FeedbackHeader";
import { FeedbackAccessNotice } from "@/components/feedback/FeedbackAccessNotice";
import { validateFeedbackToken } from "@/lib/feedback/validateFeedbackToken";

export const metadata: Metadata = {
  title: "Share Feedback",
  description:
    "Access your single-use magic link to share candid training feedback securely and anonymously.",
  robots: {
    index: false,
    follow: false,
  },
};

type SearchParams = Record<string, string | string[] | undefined>;

export default async function FeedbackPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const resolvedParams = await searchParams;
  const tokenParam = resolvedParams?.token;
  const token = Array.isArray(tokenParam) ? tokenParam[0] : tokenParam ?? "";

  const validation = token ? await validateFeedbackToken(token) : null;
  const hasAccess = Boolean(token && validation);

  const accessNotice = !token
    ? {
        title: "Feedback link required",
        description:
          "It looks like you arrived here without a valid feedback link. Please request a link from the admin team to continue.",
      }
    : {
        title: "Feedback link unavailable",
        description:
          "This feedback link has expired or was already used. Ask the admin team for a fresh link if you still need to respond.",
      };

  return (
    <main className="relative flex min-h-screen flex-col overflow-hidden bg-slate-950 text-white">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(145deg,rgba(37,99,235,0.2)_0%,rgba(14,165,233,0.08)_35%,rgba(168,85,247,0.18)_100%)]"
      />
      <div
        className="pointer-events-none absolute -left-40 top-28 h-[28rem] w-[28rem] rounded-full bg-blue-500/25 blur-3xl"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute -right-20 bottom-16 h-96 w-96 rounded-full bg-purple-600/20 blur-3xl"
        aria-hidden
      />

      <div className="relative flex flex-1 flex-col px-6 py-20 sm:px-12 lg:px-16">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-12">
          <FeedbackHeader className="w-full" />
          {hasAccess ? (
            <FeedbackForm accessToken={token} />
          ) : (
            <FeedbackAccessNotice
              title={accessNotice.title}
              description={accessNotice.description}
            />
          )}
        </div>
      </div>

      <Footer />
    </main>
  );
}
