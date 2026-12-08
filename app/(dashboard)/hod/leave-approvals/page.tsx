"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { TableSkeleton } from "@/components/shared/loading-skeleton";
import { EmptyState } from "@/components/shared/empty-state";
import InfiniteScrollTrigger from "@/components/shared/infinite-scroll-trigger";
import { getDaysInclusive } from "@/lib/utils";
import { Check, X, FileText, Eye } from "lucide-react";
import { toast } from "sonner";
import { UserAvatar } from "@/components/shared/user-avatar";
import {
  LeaveReviewModal,
  type LeaveReviewItem,
} from "@/components/leave/leave-review-modal";

type HODLeave = LeaveReviewItem & {
  user: NonNullable<LeaveReviewItem["user"]> & { role: string };
};

export default function HODLeaveApprovalsPage() {
  const [requests, setRequests] = useState<HODLeave[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [acting, setActing] = useState<{ id: string; action: "APPROVE" | "REJECT" } | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [selectedLeave, setSelectedLeave] = useState<HODLeave | null>(null);
  const tableContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const fetchLeaves = async () => {
      try {
        const res = await fetch("/api/hod/leaves?limit=10");
        if (!res.ok) {
          toast.error("Failed to fetch leave approvals");
          return;
        }
        const result = (await res.json()) as {
          data: HODLeave[];
          hasMore: boolean;
          nextCursor: string | null;
        };
        setRequests(result.data ?? []);
        setHasMore(Boolean(result.hasMore));
        setNextCursor(result.nextCursor ?? null);
      } catch {
        toast.error("Failed to fetch leave approvals");
      } finally {
        setIsLoading(false);
      }
    };
    fetchLeaves();
  }, []);

  const loadMore = useCallback(async () => {
    if (!hasMore || isLoadingMore || !nextCursor) return;
    setIsLoadingMore(true);
    try {
      const res = await fetch(`/api/hod/leaves?cursor=${nextCursor}&limit=10`);
      if (!res.ok) return;
      const result = (await res.json()) as {
        data: HODLeave[];
        hasMore: boolean;
        nextCursor: string | null;
      };
      setRequests((prev) => [...prev, ...(result.data ?? [])]);
      setHasMore(Boolean(result.hasMore));
      setNextCursor(result.nextCursor ?? null);
    } finally {
      setIsLoadingMore(false);
    }
  }, [hasMore, isLoadingMore, nextCursor]);

  const handleDecision = async (
    id: string,
    action: "APPROVE" | "REJECT",
    remarks?: string
  ) => {
    setActing({ id, action });
    try {
      const res = await fetch(`/api/hod/leaves/${id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action,
          ...(remarks ? { remarks } : {}),
        }),
      });
      const result = (await res.json()) as {
        data?: Omit<HODLeave, "user">;
        error?: string;
      };
      if (!res.ok || !result.data) {
        toast.error(result.error || "Failed to update leave status");
        return;
      }

      setRequests((prev) =>
        prev.map((r) => (r.id === id ? { ...r, ...result.data!, user: r.user } : r))
      );
      setSelectedLeave((prev) =>
        prev?.id === id ? { ...prev, ...result.data!, user: prev.user } : prev
      );

      if (action === "APPROVE") {
        toast.success("Leave approved by HOD! Attendance updated.");
      } else {
        toast.error("Leave request rejected by HOD.");
      }
    } catch {
      toast.error("Failed to update leave status");
    } finally {
      setActing(null);
    }
  };

  const canReview = (status: string) =>
    status === "PENDING_HOD" || status === "PENDING_TG";

  return (
    <div className="space-y-6">
      <PageHeader
        title="Leave Approvals & Final Sign-Off"
        description="Department authority for faculty leave (primary) and student leave approvals"
      />

      <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
        <div className="p-4 border-b">
          <h2 className="text-sm font-semibold">Department Leave Requests</h2>
        </div>

        {isLoading ? (
          <div className="p-4">
            <TableSkeleton rows={4} columns={6} />
          </div>
        ) : requests.length === 0 ? (
          <EmptyState
            title="No Leave Requests Found"
            description="Pending faculty and student leave requests will appear here."
            icon={<FileText className="h-8 w-8" />}
          />
        ) : (
          <div
            ref={tableContainerRef}
            className="max-h-[65vh] md:max-h-[480px] overflow-y-auto overflow-x-auto"
          >
            {/* Mobile Cards */}
            <div className="divide-y md:hidden">
              {requests.map((r) => {
                const isRowActing = acting?.id === r.id;
                return (
                  <div key={r.id} className="p-4 space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => setSelectedLeave(r)}
                        className="flex items-center gap-2.5 text-left min-w-0 group"
                      >
                        <UserAvatar
                          name={r.user.name}
                          avatarUrl={r.user.avatarUrl}
                          size="md"
                        />
                        <div className="min-w-0">
                          <div className="font-semibold text-sm truncate group-hover:text-primary transition">
                            {r.user.name}
                          </div>
                          <div className="text-[11px] text-muted-foreground uppercase truncate">
                            {r.user.role} • {r.leaveType} LEAVE
                          </div>
                        </div>
                      </button>
                      <StatusBadge status={r.status} />
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {new Date(r.startDate).toDateString()} to{" "}
                      {new Date(r.endDate).toDateString()} (
                      {getDaysInclusive(r.startDate, r.endDate)} Day(s))
                    </div>
                    <p className="text-xs text-foreground/90 line-clamp-2">{r.reason}</p>
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <Button
                        size="xs"
                        variant="outline"
                        onClick={() => setSelectedLeave(r)}
                      >
                        <Eye className="mr-1 h-3.5 w-3.5" /> Inspect
                      </Button>
                      {canReview(r.status) && (
                        <>
                          <Button
                            size="xs"
                            className="bg-green-600 hover:bg-green-700 flex-1"
                            loading={isRowActing && acting?.action === "APPROVE"}
                            disabled={isRowActing}
                            onClick={() => handleDecision(r.id, "APPROVE")}
                          >
                            {isRowActing && acting?.action === "APPROVE" ? null : (
                              <Check className="mr-1 h-3.5 w-3.5" />
                            )}
                            Approve
                          </Button>
                          <Button
                            size="xs"
                            variant="destructive"
                            className="flex-1"
                            loading={isRowActing && acting?.action === "REJECT"}
                            disabled={isRowActing}
                            onClick={() => handleDecision(r.id, "REJECT")}
                          >
                            {isRowActing && acting?.action === "REJECT" ? null : (
                              <X className="mr-1 h-3.5 w-3.5" />
                            )}
                            Reject
                          </Button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Desktop Table */}
            <table className="hidden md:table w-full text-left text-sm">
              <thead className="sticky top-0 z-10 border-b bg-muted text-xs font-semibold uppercase text-muted-foreground">
                <tr>
                  <th className="px-4 py-3">Applicant &amp; Role</th>
                  <th className="px-4 py-3">Leave Category</th>
                  <th className="px-4 py-3">Dates &amp; Duration</th>
                  <th className="px-4 py-3">Reason</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">HOD Decision</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {requests.map((r) => {
                  const isRowActing = acting?.id === r.id;
                  return (
                    <tr key={r.id} className="hover:bg-muted/30 transition">
                      <td className="px-4 py-3 text-xs">
                        <button
                          type="button"
                          onClick={() => setSelectedLeave(r)}
                          className="flex items-center gap-2.5 text-left group"
                        >
                          <UserAvatar
                            name={r.user.name}
                            avatarUrl={r.user.avatarUrl}
                            size="sm"
                          />
                          <div>
                            <div className="font-semibold group-hover:text-primary group-hover:underline transition">
                              {r.user.name}
                            </div>
                            <div className="text-[10px] text-muted-foreground uppercase">
                              {r.user.role}
                            </div>
                          </div>
                        </button>
                      </td>
                      <td className="px-4 py-3 text-xs">{r.leaveType} LEAVE</td>
                      <td className="px-4 py-3 text-xs">
                        <div>
                          {new Date(r.startDate).toDateString()} to{" "}
                          {new Date(r.endDate).toDateString()}
                        </div>
                        <div className="text-muted-foreground">
                          {getDaysInclusive(r.startDate, r.endDate)} Day(s)
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs max-w-sm text-muted-foreground">
                        <p className="line-clamp-2">{r.reason}</p>
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={r.status} />
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1.5">
                          <Button
                            size="xs"
                            variant="ghost"
                            onClick={() => setSelectedLeave(r)}
                          >
                            <Eye className="mr-1 h-3.5 w-3.5" /> Details
                          </Button>
                          {canReview(r.status) ? (
                            <>
                              <Button
                                size="xs"
                                className="bg-green-600 hover:bg-green-700"
                                loading={isRowActing && acting?.action === "APPROVE"}
                                disabled={isRowActing}
                                onClick={() => handleDecision(r.id, "APPROVE")}
                              >
                                {isRowActing && acting?.action === "APPROVE" ? null : (
                                  <Check className="mr-1 h-3.5 w-3.5" />
                                )}
                                Approve
                              </Button>
                              <Button
                                size="xs"
                                variant="destructive"
                                loading={isRowActing && acting?.action === "REJECT"}
                                disabled={isRowActing}
                                onClick={() => handleDecision(r.id, "REJECT")}
                              >
                                {isRowActing && acting?.action === "REJECT" ? null : (
                                  <X className="mr-1 h-3.5 w-3.5" />
                                )}
                                Reject
                              </Button>
                            </>
                          ) : (
                            <span className="text-xs text-muted-foreground italic">
                              Logged
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            <InfiniteScrollTrigger
              hasMore={hasMore}
              isLoadingMore={isLoadingMore}
              onLoadMore={loadMore}
              rootMargin="100px"
              scrollContainerRef={tableContainerRef}
            />
          </div>
        )}
      </div>

      <LeaveReviewModal
        leave={selectedLeave}
        onClose={() => setSelectedLeave(null)}
        canReview={selectedLeave ? canReview(selectedLeave.status) : false}
        isSubmitting={Boolean(selectedLeave) && acting?.id === selectedLeave?.id}
        submittingAction={acting?.id === selectedLeave?.id ? acting?.action ?? null : null}
        onDecision={handleDecision}
      />
    </div>
  );
}
