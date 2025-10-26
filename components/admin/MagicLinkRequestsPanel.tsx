"use client";

import { useMemo, useState } from "react";
import { toast } from "react-hot-toast";
import type { MagicLinkSortOption } from "@/lib/admin/magicLinkRequests";

type RequestStatus = "pending" | "sent";

export type MagicLinkRequestRow = {
  id: string;
  email: string;
  status: RequestStatus;
  requestedAt: string;
};

const SORT_OPTIONS: { value: MagicLinkSortOption; label: string }[] = [
  { value: "newest", label: "Newest" },
  { value: "oldest", label: "Oldest" },
  { value: "pending", label: "Pending" },
  { value: "sent", label: "Sent" },
];

export function MagicLinkRequestsPanel({
  initialRequests,
  initialSort,
  initialError,
}: {
  initialRequests: MagicLinkRequestRow[];
  initialSort: MagicLinkSortOption;
  initialError?: string | null;
}) {
  const [requests, setRequests] = useState<MagicLinkRequestRow[]>(initialRequests);
  const [sort, setSort] = useState<MagicLinkSortOption>(initialSort);
  const [error, setError] = useState<string | null>(initialError ?? null);
  const [isLoading, setIsLoading] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [sendingRequestId, setSendingRequestId] = useState<string | null>(null);

  const dateFormatter = useMemo(
    () =>
      new Intl.DateTimeFormat("en-US", {
        dateStyle: "medium",
        timeStyle: "short",
      }),
    []
  );

  const fetchRequests = async (nextSort: MagicLinkSortOption) => {
    setIsLoading(true);
    setError(null);
    setActionError(null);

    try {
      const params = new URLSearchParams();
      if (nextSort !== "newest") {
        params.set("sort", nextSort);
      }

      const query = params.toString();
      const response = await fetch(query ? `/api/admin/requests?${query}` : "/api/admin/requests", {
        cache: "no-store",
      });
      const data = await response.json().catch(() => null);

      if (!response.ok || !data || !Array.isArray(data.requests)) {
        throw new Error(data?.error ?? "Failed to load requests");
      }

      setRequests(data.requests as MagicLinkRequestRow[]);
      setSort(nextSort);
    } catch (fetchError) {
      console.error("Failed to load magic link requests", fetchError);
      setError("Unable to load feedback requests right now.");
      toast.error("Unable to load feedback requests right now.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSortChange = async (nextSort: MagicLinkSortOption) => {
    if (nextSort === sort && !error) {
      return;
    }

    await fetchRequests(nextSort);
  };

  const handleRetry = () => {
    void fetchRequests(sort);
  };

  const handleSendLink = async (requestId: string) => {
    setActionError(null);
    setSendingRequestId(requestId);

    const toastId = toast.loading("Sending feedback link…");

    try {
      const response = await fetch(`/api/admin/requests/${requestId}/send`, {
        method: "POST",
      });

      const data = await response.json().catch(() => null);

      if (!response.ok || !data || !data.request) {
        throw new Error(data?.error ?? "Failed to send feedback link.");
      }

      setRequests((current) =>
        current.map((request) =>
          request.id === requestId
            ? {
                ...request,
                status: data.request.status,
              }
            : request
        )
      );
      toast.success("Feedback link sent", { id: toastId });
    } catch (sendError) {
      console.error("Failed to send feedback link", sendError);
      setActionError("Unable to send the feedback link. Please try again.");
      const message =
        sendError instanceof Error && sendError.message
          ? sendError.message
          : "Unable to send the feedback link. Please try again.";
      toast.error(message, { id: toastId });
    } finally {
      setSendingRequestId(null);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-lg font-semibold text-white">Requests</h3>
        <div className="flex items-center gap-2 text-sm">
          <span className="text-white/60">Sort by:</span>
          <div className="flex rounded-full border border-white/10 bg-white/5 p-1 shadow-inner">
            {SORT_OPTIONS.map((option) => {
              const isActive = option.value === sort;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => handleSortChange(option.value)}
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
      ) : requests.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-white/5 p-6 text-sm text-white/70">
          No feedback requests yet. Once someone submits a request, it will appear here for review.
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-white/10 bg-white/5 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.08)]">
          <div className="relative max-h-[440px] overflow-auto">
            <table className="min-w-[720px] w-full divide-y divide-white/10 text-sm">
              <thead className="sticky top-0 bg-slate-900/80 backdrop-blur">
                <tr className="text-left text-xs uppercase tracking-[0.2em] text-white/50">
                  <th className="px-6 py-3">Email</th>
                  <th className="px-6 py-3">Status</th>
                  <th className="px-6 py-3">Requested</th>
                  <th className="px-6 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {requests.map((request) => {
                  const isSending = sendingRequestId === request.id;
                  const isSent = request.status === "sent";
                  const statusPillClass = isSent
                    ? "bg-emerald-500/10 text-emerald-300"
                    : "bg-indigo-500/10 text-indigo-300";
                  const actionButtonClass = [
                    "inline-flex items-center rounded-full px-3 py-1.5 text-xs font-semibold transition",
                    isSent
                      ? "bg-emerald-500/10 text-emerald-200"
                      : "bg-indigo-500/10 text-indigo-200 hover:bg-indigo-500/20 hover:text-white",
                    isSending ? "cursor-wait opacity-60" : "",
                  ]
                    .filter(Boolean)
                    .join(" ");

                  return (
                    <tr key={request.id} className="text-white/90">
                      <td className="px-6 py-3 font-medium">{request.email}</td>
                      <td className="px-6 py-3">
                        <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${statusPillClass}`}>
                          {request.status}
                        </span>
                      </td>
                      <td className="px-6 py-3 text-white/70">
                        {dateFormatter.format(new Date(request.requestedAt))}
                      </td>
                      <td className="px-6 py-3 text-right">
                        <button
                          type="button"
                          disabled={isSent || isSending || isLoading}
                          onClick={() => handleSendLink(request.id)}
                          className={actionButtonClass}
                          title={isSent ? "Feedback link already sent." : "Send feedback link"}
                        >
                          {isSending ? "Sending…" : isSent ? "Sent" : "Send link"}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {isLoading ? (
        <p className="text-xs text-white/50">Loading latest data…</p>
      ) : null}

      {actionError ? (
        <p className="text-sm text-rose-200">{actionError}</p>
      ) : null}
    </div>
  );
}
