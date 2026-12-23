"use client";

import { EmptyState } from "@/components/shared/empty-state";
import InfiniteScrollTrigger from "@/components/shared/infinite-scroll-trigger";
import { TableSkeleton } from "@/components/shared/loading-skeleton";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { UserAvatar } from "@/components/shared/user-avatar";
import { Button } from "@/components/ui/button";
import { Eye, Mail, Phone, AlertTriangle } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";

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

export default function TGStudentsPage() {
  const [data, setData] = useState<Student[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [hasMore, setHasMore] = useState(false);
  const [cursor, setCursor] = useState<string | null>(null);
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  useEffect(() => {
    const fetchStundentData = async () => {
      try {
        setIsLoading(true);
        const res = await fetch("/api/tg/students?limit=10");
        if (!res.ok) {
          console.log("Student Fetch Failed");
          toast.error("Failed to fetch students data");
          return;
        }

        const result = (await res.json()) as {
          hasMore: boolean;
          data: Student[];
          nextCursor: string | null;
        };
        setData(result.data ?? []);
        setCursor(result.nextCursor ?? null);
        setHasMore(result.hasMore);
      } catch (error) {
        console.log("Student Fetch Failed");
        toast.error("Failed to fetch students data");
      } finally {
        setIsLoading(false);
      }
    };
    fetchStundentData();
  }, []);

  const loadMore = useCallback(async () => {
    if (!hasMore || isLoadingMore || !cursor) return;
    setIsLoadingMore(true);
    try {
      const res = await fetch(`/api/tg/students?cursor=${cursor}&limit=10`);
      if (!res.ok) return;
      const result = (await res.json()) as {
        data: Student[];
        hasMore: boolean;
        nextCursor: string | null;
      };
      setData((prev) => [...prev, ...(result.data ?? [])]);
      setHasMore(Boolean(result.hasMore));
      setCursor(result.nextCursor ?? null);
    } finally {
      setIsLoadingMore(false);
    }
  }, [hasMore, isLoadingMore, cursor]);
  return (
    <div className="space-y-6">
      <PageHeader
        title="Assigned Students Roster"
        description={`Teacher Guardian Ward: Third Year (TE - Division A) •  Total: ${data.length} Registered Students`}
      />

      <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          {isLoading ? (
            <TableSkeleton columns={7} rows={4} />
          ) : data?.length == 0 ? (
            <EmptyState
              title="No data Yet.."
              description="Wait till registration"
            />
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="border-b bg-muted/40 text-xs font-semibold uppercase text-muted-foreground">
                <tr>
                  <th className="px-4 py-3">User</th>
                  <th className="px-4 py-3">Roll &amp; Name</th>
                  <th className="px-4 py-3">Enrollment No</th>
                  <th className="px-4 py-3">Cumulative Attendance</th>
                  <th className="px-4 py-3">Today&apos;s Status</th>
                  <th className="px-4 py-3">Last Active Edge Event</th>
                  <th className="px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {data?.map((student) => {
                  const isDeficit = student.attendancePercentage < 75;
                  return (
                    <tr
                      key={student.id}
                      className="hover:bg-muted/30 transition"
                    >
                      <td className="px-4 py-3">
                        <UserAvatar
                          name={student.name}
                          avatarUrl={student.avatarUrl}
                          size="sm"
                        />
                      </td>
                      <td className="px-4 py-3 font-medium">
                        <div>{student.name}</div>
                        <div className="text-xs text-muted-foreground">
                          Roll No: {student.rollNo}
                        </div>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs">
                        {student.enrollmentNo}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <span
                            className={`font-bold font-mono text-xs ${
                              isDeficit ? "text-destructive" : "text-green-600"
                            }`}
                          >
                            {student.attendancePercentage}%
                          </span>
                          {isDeficit && (
                            <span className="flex items-center gap-0.5 text-[10px] bg-destructive/10 text-destructive px-1.5 py-0.5 rounded font-medium">
                              <AlertTriangle className="h-3 w-3" /> Deficit
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={student.todayStatus} />
                      </td>
                      <td className="px-4 py-3 text-xs text-muted-foreground">
                        {student.lastRecordedDate
                          ? new Date(student.lastRecordedDate).toDateString()
                          : "Never"}
                      </td>
                      <td className="px-4 py-3">
                        <Link href={`/tg/attendance/${student.id}`}>
                          <Button variant="ghost" size="xs">
                            <Eye className="mr-1 h-3.5 w-3.5" /> Full Record
                          </Button>
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
        <InfiniteScrollTrigger
          hasMore={hasMore}
          isLoadingMore={isLoadingMore}
          onLoadMore={loadMore}
        />
      </div>
    </div>
  );
}
