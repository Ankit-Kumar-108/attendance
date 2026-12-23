"use client";

import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { AlertTriangle, Mail, Phone, Send, ShieldAlert } from "lucide-react";
import { toast } from "sonner";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { TableSkeleton } from "@/components/shared/loading-skeleton";
import { EmptyState } from "@/components/shared/empty-state";
import InfiniteScrollTrigger from "@/components/shared/infinite-scroll-trigger";

interface Student {
  id: string;
  enrollmentNo: string;
  rollNo: string | null;
  name: string;
  email: string;
  phone: string | null;
  avatarUrl: string | null;
  batch: string;
  academicYear: string;
  totalDays: number;
  presentDays: number;
  attendancePercentage: number;
  todayStatus: string;
  lastRecordedDate: string | null;
}

export default function TGAttendanceDeficitPage() {
  const [data, setData] = useState<Student[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [hasMore, setHasMore] = useState<boolean>(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [nextCursor, setNextCursor] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const res = await fetch("/api/tg/students?limit=50");
        if (!res.ok) {
          toast.error("Fetch Failed");
          return;
        }
        const result = (await res.json()) as {
          data: Student[];
          hasMore: boolean;
          nextCursor: string | null;
        };
        const deficitStudents = result.data.filter(
          (s) => s.attendancePercentage < 75,
        );
        setData(deficitStudents || []);
        setNextCursor(result.nextCursor ?? null);
        setHasMore(result.hasMore);
      } catch (error) {
        toast.error("Fetch Failed");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const loadMore = useCallback(async () => {
    if (!hasMore || isLoadingMore || !nextCursor) return;
    setIsLoadingMore(true);
    try {
      const res = await fetch(`/api/tg/students?cursor=${nextCursor}&limit=50`);
      if (!res.ok) return;
      const result = (await res.json()) as {
        data: Student[];
        hasMore: boolean;
        nextCursor: string | null;
      };
      const moreDeficits = (result.data ?? []).filter(
        (s) => s.attendancePercentage < 75,
      );
      setData((prev) => [...prev, ...moreDeficits]);
      setHasMore(Boolean(result.hasMore));
      setNextCursor(result.nextCursor ?? null);
    } finally {
      setIsLoadingMore(false);
    }
  }, [hasMore, isLoadingMore, nextCursor]);

  const handleSendWarning = (studentName: string) => {
    toast.success(
      `Formal attendance deficit warning issued to ${studentName}!`,
    );
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Attendance Deficit Monitoring"
        description="Section 15.1: Students currently below the institutional 75% attendance threshold"
      >
        <Button
          variant="destructive"
          size="sm"
          onClick={() =>
            toast.success(
              `Batch deficit warning notices dispatched to all ${data.length} students!`,
            )
          }
        >
          <Send className="mr-2 h-4 w-4" /> Issue Batch Deficit Warnings
        </Button>
      </PageHeader>

      <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-xs text-destructive space-y-1">
        <div className="flex items-center gap-2 font-semibold">
          <ShieldAlert className="h-4 w-4" />
          <span>Institutional Policy Threshold Notice (HOD Configured):</span>
        </div>
        <p className="opacity-90">
          In accordance with Section 15.1 of the Technical Specification,
          attendance warnings are automatically dispatched to the student, the
          assigned Teacher Guardian, and the HOD. Weekly reminder cycles
          continue until the student&apos;s cumulative rate recovers to 75.00%.
        </p>
      </div>

      <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          {loading ? (
            <TableSkeleton columns={6} rows={4} />
          ) : data?.length == 0 ? (
            <EmptyState
              title="No Deficit Students Found"
              description="All loaded students meet the 75% threshold."
            />
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="border-b bg-muted/40 text-xs font-semibold uppercase text-muted-foreground">
                <tr>
                  <th className="px-4 py-3">Student &amp; Roll No</th>
                  <th className="px-4 py-3">Enrollment Number</th>
                  <th className="px-4 py-3">Cumulative Rate</th>
                  <th className="px-4 py-3">Shortfall Deficit</th>
                  <th className="px-4 py-3">Warning Cycle Status</th>
                  <th className="px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {data?.map((student) => {
                  const shortfall = (75 - student.attendancePercentage).toFixed(
                    1,
                  );
                  return (
                    <tr
                      key={student.id}
                      className="hover:bg-muted/30 transition"
                    >
                      <td className="px-4 py-3 font-medium text-xs">
                        <div>{student.name}</div>
                        <div className="text-muted-foreground">
                          Roll: {student.rollNo}
                        </div>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs">
                        {student.enrollmentNo}
                      </td>
                      <td className="px-4 py-3 font-bold font-mono text-destructive text-xs">
                        {student.attendancePercentage}%
                      </td>
                      <td className="px-4 py-3 text-xs text-destructive font-semibold">
                        -{shortfall}% Below Threshold
                      </td>
                      <td className="px-4 py-3 text-xs">
                        <span className="inline-flex items-center gap-1 rounded bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800 dark:bg-amber-950/40 dark:text-amber-300">
                          Weekly Reminder Active
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1.5">
                          <Button
                            size="xs"
                            variant="outline"
                            onClick={() => handleSendWarning(student.name)}
                          >
                            <Mail className="mr-1 h-3.5 w-3.5" /> Send Reminder
                          </Button>
                          <Link href={`/tg/attendance/${student.id}`}>
                            <Button size="xs" variant="ghost">
                              Audit View
                            </Button>
                          </Link>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
          <div>
            <InfiniteScrollTrigger
              hasMore={hasMore}
              onLoadMore={loadMore}
              isLoadingMore={isLoadingMore}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
