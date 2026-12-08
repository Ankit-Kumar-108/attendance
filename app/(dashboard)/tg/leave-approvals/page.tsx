"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Check, X, FileText, Eye } from "lucide-react";
import { toast } from "sonner";
import { TableSkeleton } from "@/components/shared/loading-skeleton";
import { EmptyState } from "@/components/shared/empty-state";
import InfiniteScrollTrigger from "@/components/shared/infinite-scroll-trigger";
import { UserAvatar } from "@/components/shared/user-avatar";
import {
  LeaveReviewModal,
  type LeaveReviewItem,
} from "@/components/leave/leave-review-modal";
import { getDaysInclusive } from "@/lib/utils";

type TGLeave = LeaveReviewItem & {
  user: NonNullable<LeaveReviewItem["user"]>;
};

export default function TGLeaveApprovalsPage() {
  const [leaves, setLeaves] = useState<TGLeave[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [cancelActionId, setCancelActionId] = useState<string | null>(null);
  const [approveActionId, setApproveActionId] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [selectedLeave, setSelectedLeave] = useState<TGLeave | null>(null);
  const tableContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const fetchLeaves = async () => {
      try {
        const res = await fetch("/api/tg/leaves?limit=10");

        if (!res.ok) {
          toast.error("Failed to fetch Leave Requests");
          return;
        }

        const result = (await res.json()) as {
          data: TGLeave[];
          hasMore: boolean;
          nextCursor: string | null;
        }
        setLeaves(result.data);
        setHasMore(result.hasMore)
        setNextCursor(result.nextCursor)
      } catch (error) {
        toast.error("Failed to fetch Leave Requests");
      } finally {
        setIsLoading(false);
      }
    };
    fetchLeaves();
  }, []);

  const fetchMore = useCallback(async() => {
    if(isLoading || isLoadingMore || !hasMore || !nextCursor)
      return
    setIsLoadingMore(true)
    try {
      const res = await fetch(`/api/tg/leaves?cursor=${nextCursor}&limit=10`)
      if(!res.ok){
        toast.error("Failed to fetch more leave requests")
        return
      }
      const result = (await res.json()) as {
        data: TGLeave[];
        nextCursor: string | null;
        hasMore: boolean;
      }
      setLeaves((prev) => [...prev, ...result.data]);
      setNextCursor(result.nextCursor);
      setHasMore(result.hasMore);
    } catch (error) {
      toast.error("Failed to fetch more leave requests")
      return;
    } finally {
      setIsLoadingMore(false);
    }
  },[hasMore, nextCursor, isLoading, isLoadingMore])

  const handleAction = async (
    id: string,
    action: "APPROVE" | "REJECT",
    remarks?: string
  ) => {
    if (action === "APPROVE") {
      setApproveActionId(id);
    } else {
      setCancelActionId(id);
    }
    try {
      const res = await fetch(`/api/tg/leaves/${id}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          action,
          ...(remarks ? { remarks } : {}),
        }),
      });
      if (!res.ok) {
        console.error("Failed to update status");
        toast.error("Failed to update status");
        return;
      }

      const result = (await res.json()) as { data: Omit<TGLeave, "user"> };
      if (!result) {
        console.error("Invalid Json Body");
        toast.error("Invalid Json Body");
        return;
      }
      setLeaves((prev) =>
        prev.map((l) =>
          l.id === id
            ? {
                ...l,
                ...result.data,
                user: l.user,
              }
            : l,
        ),
      );
      setSelectedLeave((prev) =>
        prev?.id === id ? { ...prev, ...result.data, user: prev.user } : prev,
      );

      if (action === "APPROVE") {
        toast.success("Leave application approved");
      } else {
        toast.error("Leave application rejected.");
      }
    } catch (error) {
      toast.error("Failed to update leave status");
    } finally {
      setApproveActionId(null);
      setCancelActionId(null);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Student Leave Approvals"
        description="Teacher Guardian Review: Approve or reject student leave applications in your batch"
      />

      <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
        <div className="p-4 border-b">
          <h2 className="text-sm font-semibold">
            Student Leave Requests in Your Batch
          </h2>
        </div>
        {isLoading ? (
          <div className="p-4">
            <TableSkeleton rows={4} columns={6} />
          </div>
        ) : leaves.length === 0 ? (
          <EmptyState
            title="No Leave Requests Found"
            description="You are all caught up!"
            icon={<FileText className="h-8 w-8" />}
          />
        ) : (
          <div
            ref={tableContainerRef}
            className="max-h-[65vh] md:max-h-[480px] overflow-y-auto overflow-x-auto"
          >
            {/* Mobile Cards */}
            <div className="divide-y md:hidden">
              {leaves.map((leave) => (
                <div key={leave.id} className="p-4 space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedLeave(leave)}
                      className="flex items-center gap-2.5 text-left min-w-0 group"
                    >
                      <UserAvatar
                        name={leave.user.name}
                        avatarUrl={leave.user.avatarUrl}
                        size="md"
                      />
                      <div className="min-w-0">
                        <div className="font-semibold text-sm truncate group-hover:text-primary transition">
                          {leave.user.name}
                        </div>
                        <div className="text-xs text-muted-foreground truncate">
                          {leave.leaveType} LEAVE
                          {leave.user.studentProfile?.rollNo
                            ? ` • ${leave.user.studentProfile.rollNo}`
                            : ""}
                        </div>
                      </div>
                    </button>
                    <StatusBadge status={leave.status} />
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {new Date(leave.startDate).toDateString()} to{" "}
                    {new Date(leave.endDate).toDateString()} (
                    {getDaysInclusive(leave.startDate, leave.endDate)} Day(s))
                  </div>
                  <p className="text-xs text-foreground/90 line-clamp-2">{leave.reason}</p>
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <Button
                      size="xs"
                      variant="outline"
                      onClick={() => setSelectedLeave(leave)}
                    >
                      <Eye className="mr-1 h-3.5 w-3.5" /> Inspect
                    </Button>
                    {leave.status === "PENDING_TG" && (
                      <>
                        <Button
                          size="xs"
                          className="bg-green-600 hover:bg-green-700 flex-1"
                          loading={approveActionId === leave.id}
                          onClick={() => handleAction(leave.id, "APPROVE")}
                          disabled={cancelActionId === leave.id || approveActionId === leave.id}
                        >
                          {approveActionId === leave.id ? null : (
                            <Check className="mr-1 h-3.5 w-3.5" />
                          )}
                          Approve
                        </Button>
                        <Button
                          size="xs"
                          variant="destructive"
                          className="flex-1"
                          loading={cancelActionId === leave.id}
                          onClick={() => handleAction(leave.id, "REJECT")}
                          disabled={cancelActionId === leave.id || approveActionId === leave.id}
                        >
                          {cancelActionId === leave.id ? null : (
                            <X className="mr-1 h-3.5 w-3.5" />
                          )}
                          Reject
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Table */}
            <table className="hidden md:table w-full text-left text-sm">
              <thead className="sticky top-0 z-10 border-b bg-muted text-xs font-semibold uppercase text-muted-foreground">
                <tr>
                  <th className="px-4 py-3">Student</th>
                  <th className="px-4 py-3">Leave Type</th>
                  <th className="px-4 py-3">Dates &amp; Days</th>
                  <th className="px-4 py-3">Reason</th>
                  <th className="px-4 py-3">Stage Status</th>
                  <th className="px-4 py-3">TG Decision</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {leaves.map((leave) => (
                  <tr key={leave.id} className="hover:bg-muted/30 transition">
                    <td className="px-4 py-3 text-xs">
                      <button
                        type="button"
                        onClick={() => setSelectedLeave(leave)}
                        className="flex items-center gap-2.5 text-left group"
                      >
                        <UserAvatar
                          name={leave.user.name}
                          avatarUrl={leave.user.avatarUrl}
                          size="sm"
                        />
                        <div>
                          <div className="font-semibold group-hover:text-primary group-hover:underline transition">
                            {leave.user.name}
                          </div>
                          <div className="text-[11px] text-muted-foreground">
                            {leave.user.studentProfile?.rollNo ||
                              leave.user.studentProfile?.enrollmentNo ||
                              "Click to view bio"}
                          </div>
                        </div>
                      </button>
                    </td>
                    <td className="px-4 py-3 text-xs">
                      {leave.leaveType} LEAVE
                    </td>
                    <td className="px-4 py-3 text-xs">
                      <div>
                        {new Date(leave.startDate).toDateString()} to{" "}
                        {new Date(leave.endDate).toDateString()}
                      </div>
                      <div className="text-muted-foreground">
                        {getDaysInclusive(leave.startDate, leave.endDate)} Day(s)
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs max-w-xs text-muted-foreground">
                      <p className="line-clamp-2">{leave.reason}</p>
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={leave.status} />
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5">
                        <Button
                          size="xs"
                          variant="ghost"
                          onClick={() => setSelectedLeave(leave)}
                        >
                          <Eye className="mr-1 h-3.5 w-3.5" /> Details
                        </Button>
                        {leave.status === "PENDING_TG" ? (
                          <>
                            <Button
                              size="xs"
                              className="bg-green-600 hover:bg-green-700"
                              loading={approveActionId === leave.id}
                              onClick={() => handleAction(leave.id, "APPROVE")}
                              disabled={cancelActionId === leave.id || approveActionId === leave.id}
                            >
                              {approveActionId === leave.id ? null : (
                                <Check className="mr-1 h-3.5 w-3.5" />
                              )}
                              Approve
                            </Button>
                            <Button
                              size="xs"
                              variant="destructive"
                              loading={cancelActionId === leave.id}
                              onClick={() => handleAction(leave.id, "REJECT")}
                              disabled={cancelActionId === leave.id || approveActionId === leave.id}
                            >
                              {cancelActionId === leave.id ? null : (
                                <X className="mr-1 h-3.5 w-3.5" />
                              )}
                              Reject
                            </Button>
                          </>
                        ) : (
                          <span className="text-xs text-muted-foreground italic">
                            Recorded
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <InfiniteScrollTrigger
              hasMore={hasMore}
              isLoadingMore={isLoadingMore}
              onLoadMore={fetchMore}
              rootMargin="100px"
              scrollContainerRef={tableContainerRef}
            />
          </div>
        )}
      </div>

      <LeaveReviewModal
        leave={selectedLeave}
        onClose={() => setSelectedLeave(null)}
        canReview={selectedLeave?.status === "PENDING_TG"}
        isSubmitting={
          Boolean(selectedLeave) &&
          (approveActionId === selectedLeave?.id || cancelActionId === selectedLeave?.id)
        }
        submittingAction={
          approveActionId === selectedLeave?.id
            ? "APPROVE"
            : cancelActionId === selectedLeave?.id
              ? "REJECT"
              : null
        }
        onDecision={handleAction}
      />
    </div>
  );
}
