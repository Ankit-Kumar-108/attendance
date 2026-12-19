"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { TableSkeleton } from "@/components/shared/loading-skeleton";
import { EmptyState } from "@/components/shared/empty-state";
import InfiniteScrollTrigger from "@/components/shared/infinite-scroll-trigger";
import { UserAvatar } from "@/components/shared/user-avatar";
import {
  CorrectionReviewModal,
  type CorrectionReviewItem,
} from "@/components/corrections/correction-review-modal";
import { Check, X, FileEdit, Eye, ArrowRight } from "lucide-react";
import { toast } from "sonner";

type TGCorrection = CorrectionReviewItem & {
  user: NonNullable<CorrectionReviewItem["user"]>;
};

export default function TGCorrectionsReviewPage() {
  const [corrections, setCorrections] = useState<TGCorrection[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [acting, setActing] = useState<{
    id: string;
    action: "APPROVE" | "REJECT";
  } | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [selectedCorrection, setSelectedCorrection] =
    useState<TGCorrection | null>(null);
  const tableContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const fetchCorrections = async () => {
      try {
        const res = await fetch("/api/tg/corrections?limit=10");
        if (!res.ok) {
          toast.error("Failed to fetch correction requests");
          return;
        }
        const result = (await res.json()) as {
          data: TGCorrection[];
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
      const res = await fetch(`/api/tg/corrections?cursor=${nextCursor}&limit=10`);
      if (!res.ok) return;
      const result = (await res.json()) as {
        data: TGCorrection[];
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

  const handleDecision = async (
    id: string,
    action: "APPROVE" | "REJECT",
    remarks?: string
  ) => {
    setActing({ id, action });
    try {
      const res = await fetch(`/api/tg/corrections/${id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action,
          ...(remarks ? { remarks } : {}),
        }),
      });
      const result = (await res.json()) as {
        data?: Omit<TGCorrection, "user">;
        error?: string;
      };
      if (!res.ok || !result.data) {
        toast.error(result.error || "Failed to update correction request");
        return;
      }

      setCorrections((prev) =>
        prev.map((c) => (c.id === id ? { ...c, ...result.data!, user: c.user } : c))
      );
      setSelectedCorrection((prev) =>
        prev?.id === id ? { ...prev, ...result.data!, user: prev.user } : prev
      );

      if (action === "APPROVE") {
        toast.success(
          "Attendance correction approved! Student daily record updated."
        );
      } else {
        toast.error("Correction request rejected.");
      }
    } catch {
      toast.error("Failed to update correction request");
    } finally {
      setActing(null);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Student Attendance Corrections"
        description="Review student attendance dispute requests for your assigned batches"
      />

      <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
        <div className="p-4 border-b">
          <h2 className="text-sm font-semibold">Batch Correction Queue</h2>
        </div>

        {isLoading ? (
          <div className="p-4">
            <TableSkeleton rows={4} columns={6} />
          </div>
        ) : corrections.length === 0 ? (
          <EmptyState
            title="No Correction Requests"
            description="Student correction appeals from your batches will appear here."
            icon={<FileEdit className="h-8 w-8" />}
          />
        ) : (
          <div
            ref={tableContainerRef}
            className="max-h-[65vh] md:max-h-[480px] overflow-y-auto overflow-x-auto"
          >
            {/* Mobile Cards */}
            <div className="divide-y md:hidden">
              {corrections.map((c) => {
                const isRowActing = acting?.id === c.id;
                return (
                  <div key={c.id} className="p-4 space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => setSelectedCorrection(c)}
                        className="flex items-center gap-2.5 text-left min-w-0 group"
                      >
                        <UserAvatar
                          name={c.user.name}
                          avatarUrl={c.user.avatarUrl}
                          size="md"
                        />
                        <div className="min-w-0">
                          <div className="font-semibold text-sm truncate group-hover:text-primary transition">
                            {c.user.name}
                          </div>
                          {c.user.studentProfile && (
                            <div className="text-[11px] font-mono text-muted-foreground truncate">
                              {c.user.studentProfile.enrollmentNo}
                              {c.user.studentProfile.rollNo
                                ? ` • ${c.user.studentProfile.rollNo}`
                                : ""}
                            </div>
                          )}
                        </div>
                      </button>
                      <StatusBadge status={c.status} />
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 text-xs">
                      <span className="text-muted-foreground">
                        {new Date(c.targetDate).toDateString()}:
                      </span>
                      <StatusBadge status={c.currentStatus} />
                      <ArrowRight className="h-3.5 w-3.5 text-muted-foreground" />
                      <StatusBadge status={c.requestedStatus} />
                    </div>

                    <p className="text-xs text-muted-foreground line-clamp-2">
                      {c.reason}
                    </p>

                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <Button
                        size="xs"
                        variant="outline"
                        onClick={() => setSelectedCorrection(c)}
                      >
                        <Eye className="mr-1 h-3.5 w-3.5" /> Inspect
                      </Button>
                      {c.status === "PENDING" && (
                        <>
                          <Button
                            size="xs"
                            className="bg-green-600 hover:bg-green-700 flex-1"
                            loading={isRowActing && acting?.action === "APPROVE"}
                            disabled={isRowActing}
                            onClick={() => handleDecision(c.id, "APPROVE")}
                          >
                            {!(isRowActing && acting?.action === "APPROVE") && (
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
                            onClick={() => handleDecision(c.id, "REJECT")}
                          >
                            {!(isRowActing && acting?.action === "REJECT") && (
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
                  <th className="px-4 py-3">Student</th>
                  <th className="px-4 py-3">Disputed Date</th>
                  <th className="px-4 py-3">Current → Requested</th>
                  <th className="px-4 py-3">Stated Reason</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">TG Decision</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {corrections.map((c) => {
                  const isRowActing = acting?.id === c.id;
                  return (
                    <tr key={c.id} className="hover:bg-muted/30 transition">
                      <td className="px-4 py-3 text-xs">
                        <button
                          type="button"
                          onClick={() => setSelectedCorrection(c)}
                          className="flex items-center gap-2.5 text-left group"
                        >
                          <UserAvatar
                            name={c.user.name}
                            avatarUrl={c.user.avatarUrl}
                            size="sm"
                          />
                          <div>
                            <div className="font-semibold group-hover:text-primary group-hover:underline transition">
                              {c.user.name}
                            </div>
                            {c.user.studentProfile && (
                              <div className="text-[10px] font-mono text-muted-foreground">
                                {c.user.studentProfile.enrollmentNo}
                                {c.user.studentProfile.rollNo
                                  ? ` • ${c.user.studentProfile.rollNo}`
                                  : ""}
                              </div>
                            )}
                          </div>
                        </button>
                      </td>
                      <td className="px-4 py-3 text-xs whitespace-nowrap">
                        {new Date(c.targetDate).toDateString()}
                      </td>
                      <td className="px-4 py-3 text-xs">
                        <div className="flex items-center gap-1.5">
                          <StatusBadge status={c.currentStatus} />
                          <ArrowRight className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                          <StatusBadge status={c.requestedStatus} />
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs max-w-sm text-muted-foreground">
                        <p className="line-clamp-2">{c.reason}</p>
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={c.status} />
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1.5">
                          <Button
                            size="xs"
                            variant="ghost"
                            onClick={() => setSelectedCorrection(c)}
                          >
                            <Eye className="mr-1 h-3.5 w-3.5" /> Details
                          </Button>
                          {c.status === "PENDING" ? (
                            <>
                              <Button
                                size="xs"
                                className="bg-green-600 hover:bg-green-700"
                                loading={
                                  isRowActing && acting?.action === "APPROVE"
                                }
                                disabled={isRowActing}
                                onClick={() => handleDecision(c.id, "APPROVE")}
                              >
                                {!(
                                  isRowActing && acting?.action === "APPROVE"
                                ) && <Check className="mr-1 h-3.5 w-3.5" />}
                                Approve
                              </Button>
                              <Button
                                size="xs"
                                variant="destructive"
                                loading={
                                  isRowActing && acting?.action === "REJECT"
                                }
                                disabled={isRowActing}
                                onClick={() => handleDecision(c.id, "REJECT")}
                              >
                                {!(
                                  isRowActing && acting?.action === "REJECT"
                                ) && <X className="mr-1 h-3.5 w-3.5" />}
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

      <CorrectionReviewModal
        correction={selectedCorrection}
        onClose={() => setSelectedCorrection(null)}
        canReview={selectedCorrection?.status === "PENDING"}
        isSubmitting={
          Boolean(selectedCorrection) && acting?.id === selectedCorrection?.id
        }
        submittingAction={
          acting?.id === selectedCorrection?.id ? acting?.action ?? null : null
        }
        onDecision={handleDecision}
      />
    </div>
  );
}
