"use client";

import { useMemo, useState } from "react";
import { toast } from "react-hot-toast";

import type { FeedbackResponses } from "@/validation/feedbackSubmission";
import type { FeedbackSubmissionSortOption } from "@/lib/admin/feedbackSubmissions";

export type FeedbackSubmissionRow = {
  id: string;
  submittedAt: string;
  responses: FeedbackResponses;
};

const SORT_OPTIONS: { value: FeedbackSubmissionSortOption; label: string }[] = [
  { value: "newest", label: "Newest" },
  { value: "oldest", label: "Oldest" },
];

const FIELD_GROUPS: {
  title: string;
  layout?: "grid" | "stack";
  fields: { key: keyof FeedbackResponses; label: string }[];
}[] = [
  {
    title: "Overall Pulse",
    fields: [
      { key: "cloudRating", label: "Cloud Track Rating" },
      { key: "devopsRating", label: "DevOps Track Rating" },
    ],
  },
  {
    title: "Module Ratings",
    fields: [
      { key: "devopsLinuxRating", label: "Linux" },
      { key: "devopsBashRating", label: "Bash" },
      { key: "devopsGitToolsRating", label: "Git & Tooling" },
      { key: "devopsDockerRating", label: "Docker" },
      { key: "devopsTerraformRating", label: "Terraform" },
    ],
  },
  {
    title: "Facilitator Feedback",
    fields: [
      { key: "cloudFacilitatorSentiment", label: "Cloud Sentiment" },
      { key: "cloudFacilitatorDedication", label: "Cloud Dedication" },
      { key: "devopsFacilitatorSentiment", label: "DevOps Sentiment" },
      { key: "devopsFacilitatorDedication", label: "DevOps Dedication" },
    ],
  },
  {
    title: "Trainer Satisfaction",
    fields: [
      { key: "cloudTrainerSatisfaction", label: "Cloud Trainer Satisfied" },
      { key: "devopsTrainerSatisfaction", label: "DevOps Trainer Satisfied" },
    ],
  },
  {
    title: "Completion Status",
    layout: "grid",
    fields: [
      { key: "cloudCompletionStatus", label: "Cloud Curriculum" },
      { key: "devopsCompletionStatus", label: "DevOps Curriculum" },
      { key: "devopsCiCdCompletionStatus", label: "CI/CD Pipeline" },
      { key: "devopsAzureCompletionStatus", label: "Azure DevOps Portal" },
      { key: "devopsRealWorldProjectsStatus", label: "2 Real World Projects" },
      { key: "devopsClassesConsistency", label: "Class Consistency" },
    ],
  },
];

interface FeedbackResponsesPanelProps {
  initialSubmissions: FeedbackSubmissionRow[];
  initialSort: FeedbackSubmissionSortOption;
  initialPage: number;
  initialPageSize: number;
  initialTotal: number;
  initialError?: string | null;
}

export function FeedbackResponsesPanel({
  initialSubmissions,
  initialSort,
  initialPage,
  initialPageSize,
  initialTotal,
  initialError,
}: FeedbackResponsesPanelProps) {
  const [submissions, setSubmissions] = useState<FeedbackSubmissionRow[]>(initialSubmissions);
  const [sort, setSort] = useState<FeedbackSubmissionSortOption>(initialSort);
  const [page, setPage] = useState<number>(initialPage);
  const [pageSize, setPageSize] = useState<number>(initialPageSize);
  const [total, setTotal] = useState<number>(initialTotal);
  const [error, setError] = useState<string | null>(initialError ?? null);
  const [isLoading, setIsLoading] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);

  const dateTimeFormatter = useMemo(
    () =>
      new Intl.DateTimeFormat("en-US", {
        dateStyle: "medium",
        timeStyle: "short",
      }),
    []
  );

  const effectivePageSize = pageSize > 0 ? pageSize : initialPageSize || 10;
  const totalPages = Math.max(1, Math.ceil(total / effectivePageSize));

  const fetchSubmissions = async (
    nextSort: FeedbackSubmissionSortOption,
    nextPage: number
  ) => {
    setIsLoading(true);
    setError(null);

    try {
      const targetPageSize = pageSize > 0 ? pageSize : initialPageSize || 10;
      const params = new URLSearchParams();
      if (nextSort !== "newest") {
        params.set("sort", nextSort);
      }
      params.set("limit", String(targetPageSize));
      if (nextPage > 1) {
        params.set("page", String(nextPage));
      }

      const query = params.toString();
      const response = await fetch(query ? `/api/admin/feedback?${query}` : "/api/admin/feedback", {
        cache: "no-store",
      });

      const data = (await response.json().catch(() => null)) as unknown;

      if (
        !response.ok ||
        !data ||
        typeof data !== "object" ||
        !Array.isArray((data as { submissions?: unknown }).submissions)
      ) {
        const errorMessage =
          data && typeof data === "object" && "error" in data && typeof (data as { error?: string }).error === "string"
            ? (data as { error: string }).error
            : "Failed to load feedback submissions";
        throw new Error(errorMessage);
      }

      const payload = data as {
        submissions: FeedbackSubmissionRow[];
        total?: number;
        page?: number;
        pageSize?: number;
      };

      setSubmissions(payload.submissions);
      setSort(nextSort);
      setPage(payload.page ?? nextPage);
      setPageSize((current) => (payload.pageSize && payload.pageSize > 0 ? payload.pageSize : current));
      setTotal((current) => (payload.total ?? current));
    } catch (fetchError) {
      console.error("Failed to load feedback submissions", fetchError);
      setError("Unable to load feedback submissions right now.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSortChange = async (nextSort: FeedbackSubmissionSortOption) => {
    if (nextSort === sort && !error) {
      return;
    }

    await fetchSubmissions(nextSort, 1);
  };

  const handleRetry = () => {
    void fetchSubmissions(sort, page);
  };

  const handleRefresh = () => {
    void fetchSubmissions(sort, page);
  };

  const handleDownloadAll = () => {
    if (isDownloading) {
      return;
    }

    const downloadTask = (async () => {
      setIsDownloading(true);

      try {
        const response = await fetch("/api/admin/feedback/export/pdf", {
          method: "GET",
          credentials: "include",
        });

        if (!response.ok) {
          const data = await response.json().catch(() => null);
          const message =
            data && typeof data === "object" && typeof (data as { error?: string }).error === "string"
              ? (data as { error: string }).error
              : "Unable to download feedback right now.";
          throw new Error(message);
        }

        const blob = await response.blob();
        if (blob.size === 0) {
          throw new Error("Received an empty PDF file.");
        }

        const contentDisposition = response.headers.get("Content-Disposition") ?? "";
        const fileNameMatch = contentDisposition.match(/filename\*=UTF-8''([^;]+)|filename="?([^";]+)"?/i);
        const rawFileName = fileNameMatch?.[1] ?? fileNameMatch?.[2] ?? "feedback-responses.pdf";
        let fileName = rawFileName;
        try {
          fileName = decodeURIComponent(rawFileName);
        } catch {
          // Keep the raw file name if decoding fails.
        }

        const objectUrl = window.URL.createObjectURL(blob);
        const anchor = document.createElement("a");
        anchor.href = objectUrl;
        anchor.download = fileName;
        document.body.appendChild(anchor);
        anchor.click();
        anchor.remove();
        window.URL.revokeObjectURL(objectUrl);

        return fileName;
      } finally {
        setIsDownloading(false);
      }
    })();

    void toast.promise(downloadTask, {
      loading: "Preparing feedback PDF…",
      success: (fileName) => `Downloaded ${fileName}`,
      error: (downloadError) =>
        downloadError instanceof Error && downloadError.message
          ? downloadError.message
          : "Unable to download feedback right now.",
    });
  };

  const handlePageChange = (nextPage: number) => {
    if (isLoading || nextPage === page || nextPage < 1 || nextPage > totalPages) {
      return;
    }

    void fetchSubmissions(sort, nextPage);
  };

  const buildPageNumbers = () => {
    const maxVisible = 5;

    if (totalPages <= maxVisible) {
      return Array.from({ length: totalPages }, (_, index) => index + 1);
    }

    const half = Math.floor(maxVisible / 2);
    let start = Math.max(1, page - half);
    let end = start + maxVisible - 1;

    if (end > totalPages) {
      end = totalPages;
      start = end - maxVisible + 1;
    }

    return Array.from({ length: end - start + 1 }, (_, index) => start + index);
  };

  const renderFieldValue = (responses: FeedbackResponses, key: keyof FeedbackResponses) => {
    const value = responses[key];
    if (typeof value === "string" && value.trim().length === 0) {
      return "—";
    }
    return value;
  };

  const renderNotes = (label: string, note: string | undefined) => {
    if (!note || note.trim().length === 0) {
      return null;
    }

    return (
      <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
        <h5 className="text-xs font-semibold uppercase tracking-[0.18em] text-white/60">{label}</h5>
        <p className="mt-2 whitespace-pre-wrap text-sm text-white/80">{note}</p>
      </div>
    );
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-lg font-semibold text-white">Feedback Responses</h3>
        <div className="flex flex-wrap justify-center items-center gap-3 text-sm">
          <div className="flex items-center gap-2">
            <span className="text-white/60">Sort:</span>
            <div className="flex rounded-full border border-white/10 bg-white/5 p-1 shadow-inner">
              {SORT_OPTIONS.map((option) => {
                const isActive = option.value === sort;
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => void handleSortChange(option.value)}
                    className={`rounded-full px-3 py-1 font-medium transition ${
                      isActive ? "bg-white text-slate-900" : "text-white/70 hover:text-white"
                    } ${isLoading ? "cursor-wait" : ""}`}
                    disabled={isLoading}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          </div>
          <button
            type="button"
            onClick={handleRefresh}
            className="rounded-full border border-white/10 bg-white/10 px-3 py-1 font-medium text-white/70 transition hover:border-white/30 hover:text-white"
            disabled={isLoading}
          >
            Refresh
          </button>
          <button
            type="button"
            onClick={handleDownloadAll}
            className="rounded-full border border-white/10 bg-indigo-500/20 px-3 py-1 font-medium text-indigo-100 transition hover:border-indigo-300/60 hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
            disabled={isLoading || isDownloading}
          >
            {isDownloading ? "Downloading…" : "Download all (PDF)"}
          </button>
        </div>
      </div>

      {error ? (
        <div className="flex items-center justify-between gap-4 rounded-2xl border border-rose-500/40 bg-rose-500/10 p-4 text-sm text-rose-200">
          <span>{error}</span>
          <button
            type="button"
            onClick={handleRetry}
            className="rounded-full bg-white/15 px-3 py-1 font-medium text-rose-50 transition hover:bg-white/25"
          >
            Try again
          </button>
        </div>
      ) : submissions.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-white/5 p-6 text-sm text-white/70">
          No feedback submissions yet. Once learners share their thoughts, they&apos;ll appear here automatically.
        </div>
      ) : (
        <div className="flex flex-col gap-6">
          {submissions.map((submission, index) => (
            <article
              key={submission.id}
              className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.08)]"
            >
              <header className="flex flex-col gap-2 border-b border-white/10 pb-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-white/50">
                    Submission {(page - 1) * effectivePageSize + index + 1}
                  </p>
                  <p className="text-lg font-semibold text-white">
                    {dateTimeFormatter.format(new Date(submission.submittedAt))}
                  </p>
                </div>
                <p className="text-sm text-white/60">
                  Captured anonymously, no personal details stored.
                </p>
              </header>

              <div className="mt-5 grid gap-5">
                {FIELD_GROUPS.map((group) => (
                  <section key={group.title} className="space-y-3">
                    <h4 className="text-sm font-semibold tracking-[0.12em] text-white/70">
                      {group.title}
                    </h4>
                    <div
                      className={
                        group.layout === "grid"
                          ? "grid gap-3 sm:grid-cols-2 lg:grid-cols-3"
                          : "grid gap-3 sm:grid-cols-2"
                      }
                    >
                      {group.fields.map((field) => (
                        <div
                          key={field.key}
                          className="rounded-2xl border border-white/10 bg-slate-900/40 p-3 text-sm"
                        >
                          <p className="text-xs uppercase tracking-[0.18em] text-white/40">
                            {field.label}
                          </p>
                          <p className="mt-1 font-medium text-white/90">
                            {renderFieldValue(submission.responses, field.key)}
                          </p>
                        </div>
                      ))}
                    </div>
                  </section>
                ))}

                <section className="space-y-3">
                  <h4 className="text-sm font-semibold tracking-[0.12em] text-white/70">Notes</h4>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {renderNotes("Cloud Track", submission.responses.cloudSpecificNotes)}
                    {renderNotes("DevOps Track", submission.responses.devopsSpecificNotes)}
                    {submission.responses.cloudSpecificNotes.trim().length === 0 &&
                    submission.responses.devopsSpecificNotes.trim().length === 0 ? (
                      <div className="rounded-2xl border border-dashed border-white/10 bg-white/5 p-4 text-sm text-white/60 sm:col-span-2">
                        No additional notes provided.
                      </div>
                    ) : null}
                  </div>
                </section>
              </div>
            </article>
          ))}
        </div>
      )}

      {totalPages > 1 ? (
        <nav className="flex items-center justify-center gap-2 pt-2 text-sm" aria-label="Feedback pagination">
          <button
            type="button"
            onClick={() => handlePageChange(page - 1)}
            className={`rounded-full px-3 py-1 font-medium transition ${
              page === 1
                ? "cursor-not-allowed text-white/30"
                : "text-indigo-200 hover:text-white"
            }`}
            disabled={page === 1 || isLoading}
          >
            Previous
          </button>

          {buildPageNumbers().map((pageNumber) => {
            const isCurrent = pageNumber === page;
            return (
              <button
                key={pageNumber}
                type="button"
                onClick={() => handlePageChange(pageNumber)}
                className={`rounded-full px-3 py-1 font-semibold transition ${
                  isCurrent
                    ? "bg-white text-slate-900"
                    : "text-indigo-200 hover:text-white"
                } ${isLoading ? "cursor-wait" : ""}`}
                disabled={isLoading}
                aria-current={isCurrent ? "page" : undefined}
              >
                {pageNumber}
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => handlePageChange(page + 1)}
            className={`rounded-full px-3 py-1 font-medium transition ${
              page === totalPages
                ? "cursor-not-allowed text-white/30"
                : "text-indigo-200 hover:text-white"
            }`}
            disabled={page === totalPages || isLoading}
          >
            Next
          </button>
        </nav>
      ) : null}

      {isLoading ? <p className="text-xs text-white/50">Refreshing submissions…</p> : null}
    </div>
  );
}
