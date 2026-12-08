"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Plus, Calendar, FileText, Send, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { leaveRequestSchema } from "@/lib/validations/forms";
import { getDaysInclusive, getTodayDateInputValue } from "@/lib/utils";
import { TableSkeleton } from "@/components/shared/loading-skeleton";
import { EmptyState } from "@/components/shared/empty-state";
import InfiniteScrollTrigger from "@/components/shared/infinite-scroll-trigger";
import {
  LeaveReviewModal,
  type LeaveReviewItem,
} from "@/components/leave/leave-review-modal";

type Leave = LeaveReviewItem;

export default function StudentLeavePage() {
  const [showModal, setShowModal] = useState(false);
  const [leaveType, setLeaveType] = useState("SICK");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [reason, setReason] = useState("");
  const [leaves, setLeaves] = useState<Leave[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const tableContainerRef = useRef<HTMLDivElement | null>(null);
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [selectedLeave, setSelectedLeave] = useState<Leave | null>(null);

  const loadMore = useCallback(async () => {
    if (!hasMore || isLoadingMore || !nextCursor) return;
    setIsLoadingMore(true);
    try {
      const res = await fetch(
        `/api/student/leaves?cursor=${nextCursor}&limit=10`,
      );
      if (!res.ok) return;
      const result = (await res.json()) as {
        data: Leave[];
        hasMore: boolean;
        nextCursor: string | null;
      };
      setLeaves((prev) => [...prev, ...result.data]); // APPEND, don't replace!
      setHasMore(result.hasMore);
      setNextCursor(result.nextCursor);
    } finally {
      setIsLoadingMore(false);
    }
  }, [hasMore, isLoadingMore, nextCursor]);
  useEffect(() => {
    setIsLoading(true);
    const fetchLeaves = async () => {
      try {
        const res = await fetch(`/api/student/leaves?limit=10`);
        if (!res.ok) {
          toast.error("Failed to fetch leaves");
          return;
        }
        const result = (await res.json()) as {
          data: Leave[];
          hasMore: boolean;
          nextCursor: string | null;
        };
        setLeaves(result.data);
        setHasMore(result.hasMore);
        setNextCursor(result.nextCursor);
      } catch (error) {
        toast.error("Error Fetching Leaves");
      } finally {
        setIsLoading(false);
      }
    };
    fetchLeaves();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!startDate || !endDate || !reason) {
      toast.error("Please fill all mandatory fields.");
      return;
    }

    const valid = leaveRequestSchema.safeParse({
      leaveType: leaveType,
      startDate: startDate,
      endDate: endDate,
      reason: reason,
    });

    if (!valid.success) {
      const firstErr =
        Object.values(valid.error.flatten().fieldErrors).flat()[0] ||
        valid.error.issues[0]?.message;
      toast.error(firstErr || "Invalid form data");
      return;
    }
    const sendRes = async () => {
      setIsSubmitting(true);
      try {
        const res = await fetch("/api/student/leaves", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(valid.data),
        });

        const result = (await res.json()) as { data: Leave };
        if (!res.ok || !result.data) {
          toast.error("Failed to submit leave request");
          return;
        }

        setLeaves((prev) => [result.data, ...prev]);

        toast.success(
          "Leave request submitted! Awaiting Teacher Guardian (TG/HOD) review.",
        );
        setShowModal(false);
        setReason("");
        setStartDate("");
        setEndDate("");
      } catch (error) {
        toast.error("Failed to submit leave request");
      } finally {
        setIsSubmitting(false);
      }
    };
    sendRes();
  };

  const handleCancel = async (id: string) => {
    setCancellingId(id);
    try {
      const res = await fetch(`/api/student/leaves/${id}`, {
        method: "PATCH",
      });
      if (!res.ok) {
        toast.error("Failed to cancel leave");
        return;
      }
      const result = (await res.json()) as { data: Leave };
      setLeaves((prev) => prev.map((l) => (l.id === id ? result.data : l)));
      toast.success("Leave cancelled successfully");
    } catch (error) {
      toast.error("Failed to cancel leave");
    } finally {
      setCancellingId(null);
    }
  };

  const todayStr = getTodayDateInputValue();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Leave Applications"
        description="Multi approval workflow: Student → TG/HOD Review"
      >
        <Button onClick={() => setShowModal(true)} className="w-full sm:w-auto">
          <Plus className="mr-2 h-4 w-4" /> Apply for Leave
        </Button>
      </PageHeader>

      {/* Workflow Explainer */}
      <div className="rounded-xl border border-primary/20 bg-primary/5 p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs text-muted-foreground">
        <div className="flex items-center gap-3">
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary font-bold">
            1
          </div>
          <span>Student Submits Application</span>
        </div>
        <span className="hidden sm:inline">→</span>
        <div className="flex items-center gap-3">
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary font-bold">
            2
          </div>
          <span>Teacher Guardian (TG/HOD)</span>
        </div>
      </div>

      {/* Leave Application History Table */}
      <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
        <div className="p-4 border-b">
          <h2 className="text-sm font-semibold">Your Leave Requests</h2>
        </div>
        {isLoading ? (
          <div className="p-4">
            <TableSkeleton rows={4} columns={6} />
          </div>
        ) : leaves.length === 0 ? (
          <EmptyState
            title="No leave requests found"
            description="Submitted leave requests will appear here."
          />
        ) : (
          <div
            ref={tableContainerRef}
            className="max-h-[65vh] md:max-h-[420px] overflow-y-auto overflow-x-auto"
          >
            {/* Mobile Cards */}
            <div className="divide-y md:hidden">
              {leaves.map((leave) => (
                <div key={leave.id} className="p-4 space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 font-medium text-sm">
                      <FileText className="h-4 w-4 text-primary shrink-0" />
                      <span>{leave.leaveType} LEAVE</span>
                    </div>
                    <StatusBadge status={leave.status} />
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {new Date(leave.startDate).toDateString()} to{" "}
                    {new Date(leave.endDate).toDateString()} (
                    {getDaysInclusive(leave.startDate, leave.endDate)} Day(s))
                  </div>
                  <p className="text-xs text-foreground/90">{leave.reason}</p>
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-[11px] text-muted-foreground">
                      {new Date(leave.createdAt).toLocaleDateString()}
                    </span>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="ghost"
                        size="xs"
                        onClick={() => setSelectedLeave(leave)}
                      >
                        Details
                      </Button>
                      {leave.status === "PENDING_TG" && (
                        <Button
                          variant="destructive"
                          size="xs"
                          loading={cancellingId === leave.id}
                          onClick={() => handleCancel(leave.id)}
                        >
                          Cancel
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Table */}
            <table className="hidden md:table w-full text-left text-sm">
              <thead className="sticky top-0 z-10 border-b bg-muted text-xs font-semibold uppercase text-muted-foreground">
                <tr>
                  <th className="px-4 py-3">Leave Type</th>
                  <th className="px-4 py-3">Duration with Dates</th>
                  <th className="px-4 py-3">Reason</th>
                  <th className="px-4 py-3">Applied On</th>
                  <th className="px-4 py-3">Workflow Status</th>
                  <th className="px-4 py-3">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y">
                {leaves.map((leave) => (
                  <tr key={leave.id} className="hover:bg-muted/30 transition">
                    <td className="px-4 py-3 font-medium">
                      <div className="flex items-center gap-2">
                        <FileText className="h-4 w-4 text-primary" />
                        <span>{leave.leaveType} LEAVE</span>
                      </div>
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
                    <td className="px-4 py-3 text-xs max-w-xs truncate text-muted-foreground">
                      {leave.reason}
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">
                      {new Date(leave.createdAt).toLocaleString()}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={leave.status} />
                    </td>
                    <td className="px-4 py-3 text-xs">
                      <div className="flex items-center gap-2">
                        <Button
                          variant="ghost"
                          size="xs"
                          onClick={() => setSelectedLeave(leave)}
                        >
                          View Timeline
                        </Button>

                        {leave.status === "PENDING_TG" && (
                          <Button
                            variant="destructive"
                            size="xs"
                            loading={cancellingId === leave.id}
                            onClick={() => handleCancel(leave.id)}
                          >
                            Cancel
                          </Button>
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
              onLoadMore={loadMore}
              rootMargin="100px"
              scrollContainerRef={tableContainerRef}
            />
          </div>
        )}
      </div>

      {/* Apply Leave Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl border bg-card p-5 sm:p-6 shadow-xl">
            <h3 className="text-lg font-bold">Apply for Leave</h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              Submit your absence request for academic exemption
            </p>

            <form className="mt-4 space-y-4" onSubmit={handleSubmit}>
              <div>
                <label className="block text-xs font-medium mb-1">
                  Leave Type
                </label>
                <select
                  value={leaveType}
                  onChange={(e) => setLeaveType(e.target.value)}
                  className="w-full rounded-lg border bg-background px-3 py-2 text-sm"
                >
                  <option value="SICK">
                    Sick Leave (Medical Certificate needed if &gt;2 days)
                  </option>
                  <option value="DUTY">
                    Duty Leave (Representing Institute / Hackathon)
                  </option>
                  <option value="CASUAL">
                    Casual Leave (Family emergency or prior personal event)
                  </option>
                  <option value="OTHER">Other Reason</option>
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium mb-1">
                    Start Date
                  </label>
                  <input
                    type="date"
                    min={todayStr}
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full rounded-lg border bg-background px-3 py-2 text-sm"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">
                    End Date
                  </label>
                  <input
                    type="date"
                    min={startDate || todayStr}
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full rounded-lg border bg-background px-3 py-2 text-sm"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">
                  Detailed Reason
                </label>
                <textarea
                  rows={3}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Provide specific academic, medical, or institute duty justification..."
                  className="w-full rounded-lg border bg-background px-3 py-2 text-sm"
                  required
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowModal(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" loading={isSubmitting}>
                  <Send className="mr-2 h-4 w-4" /> Submit to TG
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      <LeaveReviewModal
        leave={selectedLeave}
        onClose={() => setSelectedLeave(null)}
        canReview={false}
      />
    </div>
  );
}
