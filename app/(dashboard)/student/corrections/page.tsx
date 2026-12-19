"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { TableSkeleton } from "@/components/shared/loading-skeleton";
import { EmptyState } from "@/components/shared/empty-state";
import InfiniteScrollTrigger from "@/components/shared/infinite-scroll-trigger";
import {
  CorrectionReviewModal,
  type CorrectionReviewItem,
} from "@/components/corrections/correction-review-modal";
import { correctionRequestSchema } from "@/lib/validations/forms";
import { getTodayDateInputValue } from "@/lib/utils";
import {
  Plus,
  AlertCircle,
  FileEdit,
  Send,
  ArrowRight,
  Eye,
  X,
} from "lucide-react";
import { toast } from "sonner";

type StudentCorrection = CorrectionReviewItem;

export default function StudentCorrectionsPage() {
  const [showModal, setShowModal] = useState(false);
  const [targetDate, setTargetDate] = useState("");
  const [currentStatus, setCurrentStatus] = useState("ABSENT");
  const [requestedStatus, setRequestedStatus] = useState("PRESENT");
  const [reason, setReason] = useState("");

  const [corrections, setCorrections] = useState<StudentCorrection[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [selectedCorrection, setSelectedCorrection] =
    useState<StudentCorrection | null>(null);
  const tableContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const fetchCorrections = async () => {
      try {
        const res = await fetch("/api/student/corrections?limit=10");
        if (!res.ok) {
          toast.error("Failed to fetch correction requests");
          return;
        }
        const result = (await res.json()) as {
          data: StudentCorrection[];
          hasMore: boolean;
          nextCursor: string | null;
        };
        setCorrections(result.data ?? []);
        setHasMore(Boolean(result.hasMore));
        setNextCursor(result.nextCursor ?? null);
      } catch {
        toast.error("Failed to fetch correction requests");
      } finally {
        setIsLoading(false);
      }
    };
    fetchCorrections();
  }, []);

  const loadMore = useCallback(async () => {
    if (!hasMore || isLoadingMore || !nextCursor) return;
    setIsLoadingMore(true);
    try {
      const res = await fetch(
        `/api/student/corrections?cursor=${nextCursor}&limit=10`
      );
      if (!res.ok) return;
      const result = (await res.json()) as {
        data: StudentCorrection[];
        hasMore: boolean;
        nextCursor: string | null;
      };
      setCorrections((prev) => [...prev, ...(result.data ?? [])]);
      setHasMore(Boolean(result.hasMore));
      setNextCursor(result.nextCursor ?? null);
    } finally {
      setIsLoadingMore(false);
    }
  }, [hasMore, isLoadingMore, nextCursor]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = correctionRequestSchema.safeParse({
      targetDate,
      currentStatus,
      requestedStatus,
      reason,
    });

    if (!parsed.success) {
      const firstErr =
        Object.values(parsed.error.flatten().fieldErrors).flat()[0] ||
        parsed.error.issues[0]?.message;
      toast.error(firstErr || "Invalid correction request data");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/student/corrections", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      const result = (await res.json()) as {
        data?: StudentCorrection;
        error?: string;
      };
      if (!res.ok || !result.data) {
        toast.error(result.error || "Failed to submit correction request");
        return;
      }

      setCorrections((prev) => [result.data!, ...prev]);
      toast.success("Correction request submitted for Teacher Guardian review.");
      setShowModal(false);
      setTargetDate("");
      setReason("");
    } catch {
      toast.error("Failed to submit correction request");
    } finally {
      setIsSubmitting(false);
    }
  };

  const getLatestRemark = (corr: StudentCorrection) => {
    const withRemark = corr.approvals?.filter((a) => a.remarks);
    return withRemark && withRemark.length > 0
      ? withRemark[withRemark.length - 1]
      : null;
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Attendance Correction Requests"
        description="Submit correction appeals within the mandated 24-hour window with verified justification"
      >
        <Button onClick={() => setShowModal(true)}>
          <Plus className="mr-2 h-4 w-4" /> Request Correction
        </Button>
      </PageHeader>

      {/* Policy Banner */}
      <div className="rounded-xl border border-amber-300 bg-amber-50 dark:bg-amber-950/20 dark:border-amber-800 p-4 flex items-start gap-3 text-xs">
        <AlertCircle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="font-semibold text-amber-900 dark:text-amber-200">
            Important Policy: 24-Hour Submission Window &amp; Immutable Hardware Logs
          </p>
          <p className="text-amber-800 dark:text-amber-300 leading-relaxed">
            Attendance correction requests must be submitted promptly for disputed dates. Approved corrections append verified audit records to your attendance register.
          </p>
        </div>
      </div>

      {/* Correction History */}
      <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
        <div className="p-4 border-b">
          <h2 className="text-sm font-semibold">Your Correction Requests</h2>
        </div>

        {isLoading ? (
          <div className="p-4">
            <TableSkeleton rows={4} columns={6} />
          </div>
        ) : corrections.length === 0 ? (
          <EmptyState
            title="No Correction Requests"
            description="You haven't submitted any attendance correction appeals yet."
            icon={<FileEdit className="h-8 w-8" />}
          />
        ) : (
          <div
            ref={tableContainerRef}
            className="max-h-[65vh] md:max-h-[480px] overflow-y-auto overflow-x-auto"
          >
            {/* Mobile Cards */}
            <div className="divide-y md:hidden">
              {corrections.map((corr) => {
                const latestRemark = getLatestRemark(corr);
                return (
                  <div key={corr.id} className="p-4 space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-semibold text-sm">
                          {new Date(corr.targetDate).toDateString()}
                        </p>
                        <p className="text-[11px] text-muted-foreground">
                          Submitted {new Date(corr.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      <StatusBadge status={corr.status} />
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 text-xs">
                      <StatusBadge status={corr.currentStatus} />
                      <ArrowRight className="h-3.5 w-3.5 text-muted-foreground" />
                      <StatusBadge status={corr.requestedStatus} />
                    </div>

                    <p className="text-xs text-muted-foreground line-clamp-2">
                      {corr.reason}
                    </p>

                    {latestRemark?.remarks && (
                      <p className="text-xs rounded-md bg-muted/40 px-2.5 py-1.5 text-foreground/90">
                        <span className="font-semibold">{latestRemark.stage} Note:</span>{" "}
                        {latestRemark.remarks}
                      </p>
                    )}

                    <div className="pt-1">
                      <Button
                        size="xs"
                        variant="outline"
                        onClick={() => setSelectedCorrection(corr)}
                      >
                        <Eye className="mr-1 h-3.5 w-3.5" /> Details
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Desktop Table */}
            <table className="hidden md:table w-full text-left text-sm">
              <thead className="sticky top-0 z-10 border-b bg-muted text-xs font-semibold uppercase text-muted-foreground">
                <tr>
                  <th className="px-4 py-3">Disputed Date</th>
                  <th className="px-4 py-3">Change Requested</th>
                  <th className="px-4 py-3">Justification Reason</th>
                  <th className="px-4 py-3">Submitted On</th>
                  <th className="px-4 py-3">Review Status</th>
                  <th className="px-4 py-3">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {corrections.map((corr) => {
                  const latestRemark = getLatestRemark(corr);
                  return (
                    <tr key={corr.id} className="hover:bg-muted/30 transition">
                      <td className="px-4 py-3 font-medium text-xs whitespace-nowrap">
                        {new Date(corr.targetDate).toDateString()}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1.5">
                          <StatusBadge status={corr.currentStatus} />
                          <ArrowRight className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                          <StatusBadge status={corr.requestedStatus} />
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs max-w-sm text-muted-foreground">
                        <p className="line-clamp-2">{corr.reason}</p>
                        {latestRemark?.remarks && (
                          <p className="mt-1 text-[11px] text-foreground/80">
                            <span className="font-semibold">{latestRemark.stage}:</span>{" "}
                            {latestRemark.remarks}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-3 text-xs text-muted-foreground whitespace-nowrap">
                        {new Date(corr.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={corr.status} />
                      </td>
                      <td className="px-4 py-3">
                        <Button
                          size="xs"
                          variant="ghost"
                          onClick={() => setSelectedCorrection(corr)}
                        >
                          <Eye className="mr-1 h-3.5 w-3.5" /> View
                        </Button>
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

      {/* Submit Modal */}
      {showModal && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 p-0 sm:p-4"
          onClick={() => !isSubmitting && setShowModal(false)}
        >
          <div
            className="w-full sm:max-w-lg max-h-[92vh] overflow-y-auto rounded-t-2xl sm:rounded-2xl border bg-card p-5 sm:p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="text-lg font-bold">Request Attendance Correction</h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Submit your dispute for Teacher Guardian review
                </p>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                onClick={() => setShowModal(false)}
                disabled={isSubmitting}
                aria-label="Close modal"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>

            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-medium mb-1">
                  Target Disputed Date
                </label>
                <input
                  type="date"
                  max={getTodayDateInputValue()}
                  value={targetDate}
                  onChange={(e) => setTargetDate(e.target.value)}
                  className="w-full rounded-lg border bg-background px-3 py-2 text-sm"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium mb-1">
                    Current Recorded Status
                  </label>
                  <select
                    value={currentStatus}
                    onChange={(e) => setCurrentStatus(e.target.value)}
                    className="w-full rounded-lg border bg-background px-3 py-2 text-sm"
                  >
                    <option value="ABSENT">ABSENT</option>
                    <option value="LATE">LATE</option>
                    <option value="REJECTED">REJECTED</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">
                    Requested Correction
                  </label>
                  <select
                    value={requestedStatus}
                    onChange={(e) => setRequestedStatus(e.target.value)}
                    className="w-full rounded-lg border bg-background px-3 py-2 text-sm"
                  >
                    <option value="PRESENT">PRESENT (On-Time)</option>
                    <option value="LATE">LATE</option>
                    <option value="EXEMPTED">EXEMPTED</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">
                  Detailed Explanation &amp; Context
                </label>
                <textarea
                  rows={3}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Explain why your attendance needs correction (minimum 10 characters)..."
                  className="w-full rounded-lg border bg-background px-3 py-2 text-sm"
                  required
                />
              </div>

              <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 pt-3 border-t">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowModal(false)}
                  disabled={isSubmitting}
                  className="w-full sm:w-auto"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  loading={isSubmitting}
                  className="w-full sm:w-auto"
                >
                  {!isSubmitting && <Send className="mr-2 h-4 w-4" />}
                  Submit to TG
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Detail Modal */}
      <CorrectionReviewModal
        correction={selectedCorrection}
        onClose={() => setSelectedCorrection(null)}
        canReview={false}
      />
    </div>
  );
}
