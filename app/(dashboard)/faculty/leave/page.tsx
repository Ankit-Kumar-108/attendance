"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useSession } from "next-auth/react";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { TableSkeleton } from "@/components/shared/loading-skeleton";
import { EmptyState } from "@/components/shared/empty-state";
import InfiniteScrollTrigger from "@/components/shared/infinite-scroll-trigger";
import { leaveRequestSchema } from "@/lib/validations/forms";
import { getDaysInclusive, getTodayDateInputValue } from "@/lib/utils";
import { Plus, FileText, Send, Info } from "lucide-react";
import { toast } from "sonner";

interface FacultyLeave {
  id: string;
  leaveType: string;
  startDate: string;
  endDate: string;
  reason: string;
  status: string;
  createdAt: string;
}

export default function FacultyLeavePage() {
  const { data: session } = useSession();
  const isHOD = session?.user?.role === "HOD";

  const [showModal, setShowModal] = useState(false);
  const [leaveType, setLeaveType] = useState("CASUAL");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [reason, setReason] = useState("");

  const [leaves, setLeaves] = useState<FacultyLeave[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const tableContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const fetchLeaves = async () => {
      try {
        const res = await fetch("/api/faculty/leaves?limit=10");
        if (!res.ok) {
          toast.error("Failed to fetch leave records");
          return;
        }
        const result = (await res.json()) as {
          data: FacultyLeave[];
          hasMore: boolean;
          nextCursor: string | null;
        };
        setLeaves(result.data ?? []);
        setHasMore(Boolean(result.hasMore));
        setNextCursor(result.nextCursor ?? null);
      } catch {
        toast.error("Failed to fetch leave records");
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
      const res = await fetch(`/api/faculty/leaves?cursor=${nextCursor}&limit=10`);
      if (!res.ok) return;
      const result = (await res.json()) as {
        data: FacultyLeave[];
        hasMore: boolean;
        nextCursor: string | null;
      };
      setLeaves((prev) => [...prev, ...(result.data ?? [])]);
      setHasMore(Boolean(result.hasMore));
      setNextCursor(result.nextCursor ?? null);
    } finally {
      setIsLoadingMore(false);
    }
  }, [hasMore, isLoadingMore, nextCursor]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = leaveRequestSchema.safeParse({
      leaveType,
      startDate,
      endDate,
      reason,
    });

    if (!parsed.success) {
      const firstErr =
        Object.values(parsed.error.flatten().fieldErrors).flat()[0] ||
        parsed.error.issues[0]?.message;
      toast.error(firstErr || "Invalid leave data");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/faculty/leaves", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      const result = (await res.json()) as { data?: FacultyLeave; error?: string };
      if (!res.ok || !result.data) {
        toast.error(result.error || "Failed to submit leave request");
        return;
      }

      setLeaves((prev) => [result.data!, ...prev]);
      toast.success(
        isHOD
          ? "HOD leave recorded and automatically approved!"
          : "Leave application submitted to Head of Department (HOD)!"
      );
      setShowModal(false);
      setStartDate("");
      setEndDate("");
      setReason("");
    } catch {
      toast.error("Failed to submit leave request");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = async (id: string) => {
    setCancellingId(id);
    try {
      const res = await fetch(`/api/faculty/leaves/${id}`, { method: "PATCH" });
      const result = (await res.json()) as { data?: FacultyLeave; error?: string };
      if (!res.ok || !result.data) {
        toast.error(result.error || "Failed to cancel leave");
        return;
      }
      setLeaves((prev) => prev.map((l) => (l.id === id ? result.data! : l)));
      toast.success("Leave cancelled successfully");
    } catch {
      toast.error("Failed to cancel leave");
    } finally {
      setCancellingId(null);
    }
  };

  const todayStr = getTodayDateInputValue();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Faculty Leave Management"
        description={
          isHOD
            ? "HOD leave applications are automatically approved and logged"
            : "Approval Workflow: Faculty / TG → Direct HOD Review & Decision"
        }
      >
        <Button onClick={() => setShowModal(true)} className="w-full sm:w-auto">
          <Plus className="mr-2 h-4 w-4" /> Apply for Leave
        </Button>
      </PageHeader>

      {isHOD && (
        <div className="rounded-xl border border-primary/25 bg-primary/5 p-3.5 text-xs text-muted-foreground flex items-start gap-2.5">
          <Info className="h-4 w-4 text-primary shrink-0 mt-0.5" />
          <span>
            Signed in as <strong>HOD</strong>: Your submitted leave requests will be marked{" "}
            <strong>APPROVED</strong> automatically and reflected in faculty daily attendance.
          </span>
        </div>
      )}

      <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
        <div className="p-4 border-b">
          <h2 className="text-sm font-semibold">Your Leave Records</h2>
        </div>

        {isLoading ? (
          <div className="p-4">
            <TableSkeleton rows={4} columns={5} />
          </div>
        ) : leaves.length === 0 ? (
          <EmptyState
            title="No leave records found"
            description="Your submitted leave requests will appear here."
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
                    {leave.status === "PENDING_HOD" && (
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
              ))}
            </div>

            {/* Desktop Table */}
            <table className="hidden md:table w-full text-left text-sm">
              <thead className="sticky top-0 z-10 border-b bg-muted text-xs font-semibold uppercase text-muted-foreground">
                <tr>
                  <th className="px-4 py-3">Leave Type</th>
                  <th className="px-4 py-3">Dates &amp; Duration</th>
                  <th className="px-4 py-3">Reason</th>
                  <th className="px-4 py-3">Submitted On</th>
                  <th className="px-4 py-3">Status</th>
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
                    <td className="px-4 py-3 text-xs max-w-sm text-muted-foreground">
                      {leave.reason}
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">
                      {new Date(leave.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={leave.status} />
                    </td>
                    <td className="px-4 py-3 text-xs">
                      {leave.status === "PENDING_HOD" ? (
                        <Button
                          variant="destructive"
                          size="xs"
                          loading={cancellingId === leave.id}
                          onClick={() => handleCancel(leave.id)}
                        >
                          Cancel
                        </Button>
                      ) : (
                        <span className="text-muted-foreground italic">—</span>
                      )}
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

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl border bg-card p-5 sm:p-6 shadow-xl">
            <h3 className="text-lg font-bold">Faculty Leave Application</h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              {isHOD ? "Auto-approved HOD leave entry" : "Submit to Head of Department (HOD)"}
            </p>

            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-medium mb-1">Leave Category</label>
                <select
                  value={leaveType}
                  onChange={(e) => setLeaveType(e.target.value)}
                  className="w-full rounded-lg border bg-background px-3 py-2 text-sm"
                >
                  <option value="CASUAL">Casual Leave (CL)</option>
                  <option value="DUTY">Duty Leave (DL - University exam / Conference)</option>
                  <option value="EARNED">Earned Leave (EL)</option>
                  <option value="SICK">Medical / Sick Leave</option>
                  <option value="OTHER">Other</option>
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium mb-1">From Date</label>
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
                  <label className="block text-xs font-medium mb-1">To Date</label>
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
                  Reason &amp; Lecture Coverage Arrangement
                </label>
                <textarea
                  rows={3}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Detail the reason and any substitute faculty nominated for your scheduled slots..."
                  className="w-full rounded-lg border bg-background px-3 py-2 text-sm"
                  required
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t">
                <Button type="button" variant="outline" onClick={() => setShowModal(false)}>
                  Cancel
                </Button>
                <Button type="submit" loading={isSubmitting}>
                  <Send className="mr-2 h-4 w-4" />
                  {isHOD ? "Record Leave" : "Submit to HOD"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
