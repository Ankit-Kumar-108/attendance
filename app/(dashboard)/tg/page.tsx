"use client";

import { useSession } from "next-auth/react";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import {
  MOCK_STUDENTS,
  MOCK_LEAVE_REQUESTS,
  MOCK_CORRECTIONS,
} from "@/lib/mock-data";
import {
  Users,
  CalendarCheck,
  AlertTriangle,
  ClipboardCheck,
  FileEdit,
  ArrowRight,
  TrendingDown,
  UserCheck,
} from "lucide-react";
import Link from "next/link";

export default function TGDashboard() {
  const { data: session } = useSession();
  const assignedStudents = MOCK_STUDENTS;
  const deficitStudents = assignedStudents.filter(
    (s) => s.attendancePercentage < 75,
  );
  const pendingLeaves = MOCK_LEAVE_REQUESTS.filter(
    (l) => l.status === "PENDING_TG",
  );
  const pendingCorrections = MOCK_CORRECTIONS.filter(
    (c) => c.status === "PENDING",
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Teacher Guardian Dashboard`}
        description="Assigned Cohort: Third Year Computer Engineering (TE - Division A) • Dr. Rajesh Kulkarni"
      >
        <Link href="/tg/attendance">
          <Button size="sm">
            <UserCheck className="mr-2 h-4 w-4" /> Bulk Mark Attendance
          </Button>
        </Link>
      </PageHeader>

      {/* Critical Deficit Alert Banner */}
      {deficitStudents.length > 0 && (
        <div className="rounded-xl border border-destructive/40 bg-destructive/10 p-4 text-destructive flex items-center justify-between">
          <div className="flex items-center gap-3">
            <AlertTriangle className="h-5 w-5 shrink-0" />
            <div>
              <p className="font-semibold text-sm">
                {deficitStudents.length} Students in Cohort Below 75% Attendance
                Threshold!
              </p>
              <p className="text-xs opacity-90 mt-0.5">
                Institutional warnings have been queued. Section 15.1: TG
                intervention &amp; parent counseling recommended.
              </p>
            </div>
          </div>
          <Link href="/tg/attendance-deficit">
            <Button size="xs" variant="destructive">
              Review Deficit List
            </Button>
          </Link>
        </div>
      )}

      {/* Stats Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Assigned Students"
          value={assignedStudents.length}
          description="Division TE-A Registered"
          icon={Users}
        />
        <StatCard
          title="Today's Batch Attendance"
          value="87.5%"
          description="7 of 8 students present on Edge"
          icon={CalendarCheck}
          trend={{ value: 3.2, isPositive: true }}
        />
        <StatCard
          title="Pending Leave Approvals"
          value={pendingLeaves.length}
          description="Stage 1 Student Approvals"
          icon={ClipboardCheck}
        />
        <StatCard
          title="Pending Corrections"
          value={pendingCorrections.length}
          description="24-Hour Dispute Requests"
          icon={FileEdit}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Pending Leave Reviews */}
        <div className="rounded-xl border bg-card p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-semibold">
                Student Leaves Awaiting Your Approval
              </h2>
              <p className="text-xs text-muted-foreground">
                First approval stage before HOD sign-off
              </p>
            </div>
            <Link
              href="/tg/leave-approvals"
              className="text-xs text-primary hover:underline flex items-center gap-1"
            >
              View all <ArrowRight className="h-3 w-3" />
            </Link>
          </div>

          <div className="space-y-3">
            {pendingLeaves.map((leave) => (
              <div
                key={leave.id}
                className="flex items-center justify-between border rounded-lg p-3 hover:bg-muted/30"
              >
                <div>
                  <div className="font-semibold text-sm">{leave.applicant}</div>
                  <div className="text-xs text-muted-foreground mt-0.5">
                    {leave.type} LEAVE • {leave.startDate} to {leave.endDate} (
                    {leave.days}d)
                  </div>
                  <div className="text-[11px] text-muted-foreground mt-1 truncate max-w-xs italic">
                    &ldquo;{leave.reason}&rdquo;
                  </div>
                </div>
                <Link href="/tg/leave-approvals">
                  <Button size="xs" variant="outline">
                    Review
                  </Button>
                </Link>
              </div>
            ))}
          </div>
        </div>

        {/* Pending Attendance Corrections */}
        <div className="rounded-xl border bg-card p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-semibold">
                Disputed Attendance Corrections
              </h2>
              <p className="text-xs text-muted-foreground">
                Within 24-hour hardware dispute policy
              </p>
            </div>
            <Link
              href="/tg/corrections"
              className="text-xs text-primary hover:underline flex items-center gap-1"
            >
              View all <ArrowRight className="h-3 w-3" />
            </Link>
          </div>

          <div className="space-y-3">
            {pendingCorrections.map((corr) => (
              <div
                key={corr.id}
                className="flex items-center justify-between border rounded-lg p-3 hover:bg-muted/30"
              >
                <div>
                  <div className="font-semibold text-sm">
                    {corr.studentName}
                  </div>
                  <div className="text-xs text-muted-foreground mt-0.5">
                    Date: {corr.date} • {corr.originalStatus} →{" "}
                    <strong className="text-primary">
                      {corr.requestedStatus}
                    </strong>
                  </div>
                  <div className="text-[11px] text-muted-foreground mt-1 truncate max-w-xs">
                    {corr.reason}
                  </div>
                </div>
                <Link href="/tg/corrections">
                  <Button size="xs" variant="outline">
                    Decide
                  </Button>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
