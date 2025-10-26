"use client";

import { useMemo, useState } from "react";

import type {
  MagicLinkSessionFilter,
  MagicLinkSessionSortOption,
} from "@/lib/admin/magicLinkSessions";

export type MagicLinkSessionStatus = "active" | "consumed" | "expired";

export type MagicLinkSessionRow = {
  id: string;
  email: string;
  status: MagicLinkSessionStatus;
  requestStatus: "pending" | "sent";
  createdAt: string;
  expiresAt: string;
  usedAt: string | null;
};

const SORT_OPTIONS: { value: MagicLinkSessionSortOption; label: string }[] = [
  { value: "newest", label: "Newest" },
  { value: "oldest", label: "Oldest" },
  { value: "expiringSoon", label: "Expiring Soon" },
  { value: "expiringLatest", label: "Expiring Last" },
];

const FILTER_OPTIONS: { value: MagicLinkSessionFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "active", label: "Active" },
  { value: "consumed", label: "Consumed" },
  { value: "expired", label: "Expired" },
];

interface MagicLinkSessionsPanelProps {
  initialSessions: MagicLinkSessionRow[];
  initialSort: MagicLinkSessionSortOption;
  initialFilter: MagicLinkSessionFilter;
  initialError?: string | null;
}

export function MagicLinkSessionsPanel({
  initialSessions,
  initialSort,
  initialFilter,
  initialError,
}: MagicLinkSessionsPanelProps) {
  const [sessions, setSessions] = useState<MagicLinkSessionRow[]>(initialSessions);
  const [sort, setSort] = useState<MagicLinkSessionSortOption>(initialSort);
  const [filter, setFilter] = useState<MagicLinkSessionFilter>(initialFilter);
  const [error, setError] = useState<string | null>(initialError ?? null);
  const [isLoading, setIsLoading] = useState(false);

  const dateTimeFormatter = useMemo(
    () =>
      new Intl.DateTimeFormat("en-US", {
        dateStyle: "medium",
        timeStyle: "short",
      }),
    []
  );

  const fetchSessions = async (
    nextSort: MagicLinkSessionSortOption,
    nextFilter: MagicLinkSessionFilter
  ) => {
    setIsLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams();
      if (nextSort !== "newest") {
        params.set("sort", nextSort);
      }
      if (nextFilter !== "all") {
        params.set("status", nextFilter);
      }

      const query = params.toString();
      const response = await fetch(query ? `/api/admin/sessions?${query}` : "/api/admin/sessions", {
        cache: "no-store",
      });
      const data = await response.json().catch(() => null);

      if (!response.ok || !data || !Array.isArray(data.sessions)) {
        throw new Error(data?.error ?? "Failed to load sessions");
      }

      setSessions(data.sessions as MagicLinkSessionRow[]);
      setSort(nextSort);
      setFilter(nextFilter);
    } catch (fetchError) {
      console.error("Failed to load magic link sessions", fetchError);
      setError("Unable to load sessions right now.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSort = async (nextSort: MagicLinkSessionSortOption) => {
    if (nextSort === sort && !error) {
      return;
    }

    await fetchSessions(nextSort, filter);
  };

  const handleFilter = async (nextFilter: MagicLinkSessionFilter) => {
    if (nextFilter === filter && !error) {
      return;
    }

    await fetchSessions(sort, nextFilter);
  };

  const handleRetry = () => {
    void fetchSessions(sort, filter);
  };

  const renderStatusBadge = (status: MagicLinkSessionStatus) => {
    const baseClass =
      "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold capitalize";

    switch (status) {
      case "active":
        return `${baseClass} bg-emerald-500/10 text-emerald-300`;
      case "consumed":
        return `${baseClass} bg-sky-500/10 text-sky-300`;
      case "expired":
        return `${baseClass} bg-rose-500/10 text-rose-300`;
      default:
        return `${baseClass} bg-white/10 text-white/70`;
    }
  };

  const renderRequestStatus = (status: "pending" | "sent") => {
    const baseClass =
      "inline-flex items-center rounded-full px-2 py-1 text-[11px] font-semibold uppercase tracking-wide";

    if (status === "sent") {
      return `${baseClass} bg-indigo-500/10 text-indigo-200`;
    }

    return `${baseClass} bg-white/10 text-white/60`;
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-lg font-semibold text-white">Sessions</h3>
        <div className="flex flex-wrap items-center gap-3 text-sm">
          <div className="flex items-center gap-2">
            <span className="text-white/60">Status:</span>
            <div className="flex rounded-full border border-white/10 bg-white/5 p-1 shadow-inner">
              {FILTER_OPTIONS.map((option) => {
                const isActive = option.value === filter;
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => void handleFilter(option.value)}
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
          <div className="flex items-center gap-2">
            <span className="text-white/60">Sort:</span>
            <div className="flex rounded-full border border-white/10 bg-white/5 p-1 shadow-inner">
              {SORT_OPTIONS.map((option) => {
                const isActive = option.value === sort;
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => void handleSort(option.value)}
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
      ) : sessions.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-white/5 p-6 text-sm text-white/70">
          No active sessions yet. Issue a feedback link to see session activity here.
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-white/10 bg-white/5 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.08)]">
          <div className="relative max-h-[440px] overflow-auto">
            <table className="min-w-[880px] w-full divide-y divide-white/10 text-sm">
              <thead className="sticky top-0 bg-slate-900/80 backdrop-blur">
                <tr className="text-left text-xs uppercase tracking-[0.2em] text-white/50">
                  <th className="px-6 py-3">Email</th>
                  <th className="px-6 py-3">Session</th>
                  <th className="px-6 py-3">Request</th>
                  <th className="px-6 py-3">Created</th>
                  <th className="px-6 py-3">Expires</th>
                  <th className="px-6 py-3">Last Activity</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {sessions.map((session) => (
                  <tr key={session.id} className="text-white/90">
                    <td className="px-6 py-3 font-medium">{session.email}</td>
                    <td className="px-6 py-3">
                      <span className={renderStatusBadge(session.status)}>{session.status}</span>
                    </td>
                    <td className="px-6 py-3">
                      <span className={renderRequestStatus(session.requestStatus)}>{session.requestStatus}</span>
                    </td>
                    <td className="px-6 py-3 text-white/70">
                      {dateTimeFormatter.format(new Date(session.createdAt))}
                    </td>
                    <td className="px-6 py-3 text-white/70">
                      {dateTimeFormatter.format(new Date(session.expiresAt))}
                    </td>
                    <td className="px-6 py-3 text-white/70">
                      {session.usedAt
                        ? dateTimeFormatter.format(new Date(session.usedAt))
                        : session.status === "expired"
                        ? "Expired"
                        : "Pending"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {isLoading ? <p className="text-xs text-white/50">Loading latest data…</p> : null}
    </div>
  );
}
