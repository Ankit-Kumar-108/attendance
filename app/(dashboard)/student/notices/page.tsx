"use client";

import { useCallback, useEffect, useState } from "react";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { TableSkeleton } from "@/components/shared/loading-skeleton";
import { Button } from "@/components/ui/button";
import { Bell, Calendar, Check, CheckCheck, ShieldAlert } from "lucide-react";
import { toast } from "sonner";

interface StudentNotice {
  id: string;
  userId: string;
  type: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
  metadata?: Record<string, unknown> | null;
}

const URGENT_TYPES = new Set([
  "ATTENDANCE_WARNING",
  "SECURITY",
  "MISSED_LECTURE",
]);

function getSenderLabel(metadata?: Record<string, unknown> | null): string {
  if (metadata && typeof metadata.sender === "string" && metadata.sender.trim()) {
    return metadata.sender;
  }
  return "System";
}

export default function StudentNoticesPage() {
  const [notices, setNotices] = useState<StudentNotice[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [readingId, setReadingId] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  useEffect(() => {
    const loadNotices = async () => {
      try {
        const res = await fetch("/api/student/notices?limit=10");
        if (!res.ok) {
          toast.error("Failed to fetch notices");
          return;
        }
        const result = (await res.json()) as {
          data: StudentNotice[];
          hasMore: boolean;
          nextCursor: string | null;
        };
        setNotices(result.data ?? []);
        setHasMore(Boolean(result.hasMore));
        setNextCursor(result.nextCursor ?? null);
      } catch {
        toast.error("Failed to fetch notices");
      } finally {
        setIsLoading(false);
      }
    };
    loadNotices();
  }, []);

  const loadMore = useCallback(async () => {
    if (!hasMore || isLoadingMore || !nextCursor) return;
    setIsLoadingMore(true);
    try {
      const res = await fetch(`/api/student/notices?cursor=${nextCursor}&limit=10`);
      if (!res.ok) {
        toast.error("Failed to load more notices");
        return;
      }
      const result = (await res.json()) as {
        data: StudentNotice[];
        hasMore: boolean;
        nextCursor: string | null;
      };
      setNotices((prev) => [...prev, ...(result.data ?? [])]);
      setHasMore(Boolean(result.hasMore));
      setNextCursor(result.nextCursor ?? null);
    } catch {
      toast.error("Failed to load more notices");
    } finally {
      setIsLoadingMore(false);
    }
  }, [hasMore, isLoadingMore, nextCursor]);

  const handleRead = async (id: string) => {
    setReadingId(id);
    try {
      const res = await fetch(`/api/student/notices/${id}`, {
        method: "PATCH",
      });
      const result = (await res.json()) as {
        data?: StudentNotice;
        error?: string;
      };
      if (!res.ok || !result.data) {
        toast.error(result.error || "Failed to mark notice as read");
        return;
      }
      setNotices((prev) => prev.map((n) => (n.id === id ? result.data! : n)));
      toast.success("Notice marked as read");
    } catch {
      toast.error("Failed to mark notice as read");
    } finally {
      setReadingId(null);
    }
  };

  const unreadCount = notices.filter((n) => !n.isRead).length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Department Notices & Circulars"
        description={
          unreadCount > 0
            ? `${unreadCount} unread notification${unreadCount === 1 ? "" : "s"}`
            : "Official academic communications, attendance warnings, and event notices"
        }
      />

      <div className="space-y-3 sm:space-y-4">
        {isLoading ? (
          <div className="rounded-xl border bg-card p-4 shadow-sm">
            <TableSkeleton rows={4} columns={3} />
          </div>
        ) : notices.length === 0 ? (
          <div className="rounded-xl border bg-card shadow-sm">
            <EmptyState
              title="No Notices"
              description="You have no notices or notifications yet."
              icon={<Bell className="h-8 w-8" />}
            />
          </div>
        ) : (
          <>
            {notices.map((notice) => {
              const isUrgent = URGENT_TYPES.has(notice.type);
              const isReading = readingId === notice.id;

              return (
                <div
                  key={notice.id}
                  className={`rounded-xl border p-4 sm:p-5 shadow-sm transition ${
                    isUrgent
                      ? "border-destructive/30 bg-destructive/5 dark:bg-destructive/10"
                      : notice.isRead
                      ? "bg-card/70"
                      : "bg-card border-primary/30"
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div className="space-y-1.5 min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        {!notice.isRead && (
                          <span className="h-2 w-2 rounded-full bg-primary shrink-0" />
                        )}
                        {isUrgent ? (
                          <span className="inline-flex items-center gap-1 rounded bg-destructive px-2 py-0.5 text-[10px] font-bold uppercase text-destructive-foreground">
                            <ShieldAlert className="h-3 w-3" />
                            {notice.type.replaceAll("_", " ")}
                          </span>
                        ) : (
                          <span className="inline-flex items-center rounded bg-primary/10 px-2 py-0.5 text-[10px] font-semibold uppercase text-primary">
                            {notice.type.replaceAll("_", " ")}
                          </span>
                        )}
                        <span className="text-xs text-muted-foreground inline-flex items-center gap-1">
                          <Calendar className="h-3 w-3 shrink-0" />
                          {new Date(notice.createdAt).toLocaleString()}
                        </span>
                      </div>

                      <h3 className="text-sm sm:text-base font-bold text-foreground break-words">
                        {notice.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed break-words">
                        {notice.message}
                      </p>
                      <p className="text-[11px] text-muted-foreground pt-0.5">
                        From: <span className="font-medium">{getSenderLabel(notice.metadata)}</span>
                      </p>
                    </div>

                    <div className="flex sm:flex-col items-center sm:items-end justify-end shrink-0 pt-1 sm:pt-0">
                      {notice.isRead ? (
                        <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                          <CheckCheck className="h-3.5 w-3.5 text-emerald-600" />
                          Read
                        </span>
                      ) : (
                        <Button
                          size="xs"
                          variant="outline"
                          loading={isReading}
                          disabled={isReading}
                          onClick={() => handleRead(notice.id)}
                          className="w-full sm:w-auto"
                        >
                          {!isReading && <Check className="mr-1 h-3.5 w-3.5" />}
                          Mark as read
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}

            {hasMore && (
              <div className="flex justify-center pt-2">
                <Button
                  variant="outline"
                  size="sm"
                  loading={isLoadingMore}
                  disabled={isLoadingMore}
                  onClick={loadMore}
                >
                  Load more notices
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
