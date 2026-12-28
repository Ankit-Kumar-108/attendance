"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { Button } from "@/components/ui/button";
import { CardSkeleton, LoadingSkeleton } from "@/components/shared/loading-skeleton";
import { type LeaveReviewItem } from "@/components/leave/leave-review-modal";
import { type CorrectionReviewItem } from "@/components/corrections/correction-review-modal";
import { getDaysInclusive } from "@/lib/utils";
import {
  Users,
  CalendarCheck,
  AlertTriangle,
  ClipboardCheck,
  FileEdit,
  ArrowRight,
  UserCheck,
} from "lucide-react";
import { toast } from "sonner";

interface Student {
  id: string;
  name: string;
  attendancePercentage: number;
  todayStatus: string;
}

type TGLeave = LeaveReviewItem & {
  user: NonNullable<LeaveReviewItem["user"]>;
};

type TGCorrection = CorrectionReviewItem & {
  user: NonNullable<CorrectionReviewItem["user"]>;
};

export default function TGDashboard() {
  const { data: session } = useSession();
  const [students, setStudents] = useState<Student[]>([]);
  const [leaves, setLeaves] = useState<TGLeave[]>([]);
  const [corrections, setCorrections] = useState<TGCorrection[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        const [studentRes, leaveRes, correctionRes] = await Promise.all([
          fetch("/api/tg/students?limit=50"),
          fetch("/api/tg/leaves?limit=50"),
          fetch("/api/tg/corrections?limit=50"),
        ]);

        if (!studentRes.ok || !leaveRes.ok || !correctionRes.ok) {
          toast.error("Fetch Failed")
          throw new Error("Failed to fetch data");
        }

        const [studentData, leaveData, correctionData] = (await Promise.all([
          studentRes.json(),
          leaveRes.json(),
          correctionRes.json(),
        ])) as [
          { data: Student[] },
          { data: TGLeave[] },
          { data: TGCorrection[] },
        ];

        setStudents(studentData.data ?? []);
        setLeaves(leaveData.data ?? []);
        setCorrections(correctionData.data ?? []);
      } catch {
        toast.error("Fetch Failed");
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Teacher Guardian Dashboard"
          description={`Assigned Cohort Overview${session?.user?.name ? ` • ${session.user.name}` : ""}`}
        >
          <Link href="/tg/attendance">
            <Button size="sm">
              <UserCheck className="mr-2 h-4 w-4" /> Bulk Mark Attendance
            </Button>
          </Link>
        </PageHeader>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {Array.from({ length: 2 }).map((_, i) => (
            <div key={i} className="rounded-xl border bg-card p-5 sm:p-6 shadow-sm space-y-4">
              <div className="space-y-2">
                <div className="h-5 w-48 animate-pulse rounded bg-muted" />
                <div className="h-3 w-64 max-w-full animate-pulse rounded bg-muted" />
              </div>
              <div className="space-y-3">
                {Array.from({ length: 3 }).map((_, j) => (
                  <div key={j} className="rounded-lg border p-3">
                    <LoadingSkeleton lines={3} />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  const deficitStudents = students.filter((s) => s.attendancePercentage < 75);
  const presentTodayCount = students.filter(
    (s) => s.todayStatus === "PRESENT" || s.todayStatus === "LATE"
  ).length;
  const todayAttendancePct =
    students.length > 0
      ? ((presentTodayCount / students.length) * 100).toFixed(1)
      : "0";
  const pendingLeaves = leaves.filter((l) => l.status === "PENDING_TG");
  const pendingCorrections = corrections.filter((c) => c.status === "PENDING");

  return (
    <div className="space-y-6">
      <PageHeader
        title="Teacher Guardian Dashboard"
        description={`Assigned Cohort Overview${session?.user?.name ? ` • ${session.user.name}` : ""}`}
      >
        <Link href="/tg/attendance">
          <Button size="sm">
            <UserCheck className="mr-2 h-4 w-4" /> Bulk Mark Attendance
          </Button>
        </Link>
      </PageHeader>

      {/* Critical Deficit Alert Banner */}
      {deficitStudents.length > 0 && (
        <div className="rounded-xl border border-destructive/40 bg-destructive/10 p-4 text-destructive flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start sm:items-center gap-3">
            <AlertTriangle className="h-5 w-5 shrink-0 mt-0.5 sm:mt-0" />
            <div>
              <p className="font-semibold text-sm">
                {deficitStudents.length} Student{deficitStudents.length === 1 ? "" : "s"} in Cohort Below 75% Attendance Threshold
              </p>
              <p className="text-xs opacity-90 mt-0.5">
                TG intervention &amp; parent counseling recommended.
              </p>
            </div>
          </div>
          <Link href="/tg/attendance-deficit" className="shrink-0">
            <Button size="xs" variant="destructive" className="w-full sm:w-auto">
              Review Deficit List
            </Button>
          </Link>
        </div>
      )}

      {/* Stats Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Assigned Students"
          value={students.length}
          description="Loaded in assigned batches"
          icon={Users}
        />
        <StatCard
          title="Today's Batch Attendance"
          value={`${todayAttendancePct}%`}
          description={`${presentTodayCount} of ${students.length} students present`}
          icon={CalendarCheck}
        />
        <StatCard
          title="Pending Leave Approvals"
          value={pendingLeaves.length}
          description="Direct TG approval queue"
          icon={ClipboardCheck}
        />
        <StatCard
          title="Pending Corrections"
          value={pendingCorrections.length}
          description="Awaiting TG review"
          icon={FileEdit}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Pending Leave Reviews */}
        <div className="rounded-xl border bg-card p-5 sm:p-6 shadow-sm">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="text-base font-semibold">
                Student Leaves Awaiting Approval
              </h2>
              <p className="text-xs text-muted-foreground">
                Direct TG approval for assigned batch students
              </p>
            </div>
            <Link
              href="/tg/leave-approvals"
              className="text-xs text-primary hover:underline flex items-center gap-1 shrink-0"
            >
              View all <ArrowRight className="h-3 w-3" />
            </Link>
          </div>

          {pendingLeaves.length === 0 ? (
            <p className="text-xs text-muted-foreground py-4">
              No pending leave requests right now.
            </p>
          ) : (
            <div className="space-y-3">
              {pendingLeaves.slice(0, 5).map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border rounded-lg p-3 hover:bg-muted/30"
                >
                  <div className="min-w-0">
                    <div className="font-semibold text-sm truncate">
                      {item.user.name}
                    </div>
                    <div className="text-xs text-muted-foreground mt-0.5">
                      {item.leaveType} LEAVE •{" "}
                      {new Date(item.startDate).toDateString()} to{" "}
                      {new Date(item.endDate).toDateString()} (
                      {getDaysInclusive(item.startDate, item.endDate)}d)
                    </div>
                    <div className="text-[11px] text-muted-foreground mt-1 truncate italic">
                      &ldquo;{item.reason}&rdquo;
                    </div>
                  </div>
                  <Link href="/tg/leave-approvals" className="shrink-0">
                    <Button size="xs" variant="outline" className="w-full sm:w-auto">
                      Review
                    </Button>
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Pending Attendance Corrections */}
        <div className="rounded-xl border bg-card p-5 sm:p-6 shadow-sm">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="text-base font-semibold">
                Disputed Attendance Corrections
              </h2>
              <p className="text-xs text-muted-foreground">
                Student attendance disputes awaiting review
              </p>
            </div>
            <Link
              href="/tg/corrections"
              className="text-xs text-primary hover:underline flex items-center gap-1 shrink-0"
            >
              View all <ArrowRight className="h-3 w-3" />
            </Link>
          </div>

          {pendingCorrections.length === 0 ? (
            <p className="text-xs text-muted-foreground py-4">
              No pending correction requests right now.
            </p>
          ) : (
            <div className="space-y-3">
              {pendingCorrections.slice(0, 5).map((corr) => (
                <div
                  key={corr.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border rounded-lg p-3 hover:bg-muted/30"
                >
                  <div className="min-w-0">
                    <div className="font-semibold text-sm truncate">
                      {corr.user.name}
                    </div>
                    <div className="text-xs text-muted-foreground mt-0.5">
                      Date: {new Date(corr.targetDate).toDateString()} •{" "}
                      {corr.currentStatus} →{" "}
                      <strong className="text-primary">
                        {corr.requestedStatus}
                      </strong>
                    </div>
                    <div className="text-[11px] text-muted-foreground mt-1 truncate">
                      {corr.reason}
                    </div>
                  </div>
                  <Link href="/tg/corrections" className="shrink-0">
                    <Button size="xs" variant="outline" className="w-full sm:w-auto">
                      Decide
                    </Button>
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
