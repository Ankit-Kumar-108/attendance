"use client";

import { use } from "react";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { MOCK_STUDENTS } from "@/lib/mock-data";
import { CalendarCheck, ArrowLeft, AlertTriangle, ShieldCheck } from "lucide-react";
import Link from "next/link";

interface PageProps {
  params: Promise<{ studentId: string }>;
}

export default function TGStudentAttendanceDetailPage({ params }: PageProps) {
  const resolvedParams = use(params);
  const student = MOCK_STUDENTS.find((s) => s.id === resolvedParams.studentId) || MOCK_STUDENTS[0];
  const isDeficit = student.attendancePercentage < 75;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Link href="/tg/students">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="mr-1 h-4 w-4" /> Back to Cohort Roster
          </Button>
        </Link>
      </div>

      <PageHeader
        title={`${student.name} (${student.rollNo})`}
        description={`Enrollment No: ${student.enrollmentNo} • Academic Year: ${student.academicYear} • Batch: ${student.batch}`}
      />

      {isDeficit && (
        <div className="rounded-xl border border-destructive/40 bg-destructive/10 p-4 text-destructive flex items-center gap-3">
          <AlertTriangle className="h-5 w-5 shrink-0" />
          <div className="text-sm">
            <p className="font-semibold">Attendance Warning Level Triggered</p>
            <p className="text-xs opacity-90">
              Student has {student.attendancePercentage}% cumulative attendance. Institution requires 75.00% minimum for final examination admission.
            </p>
          </div>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Overall Attendance"
          value={`${student.attendancePercentage}%`}
          description={isDeficit ? "Below Required 75%" : "Eligible for Term End Exams"}
          icon={CalendarCheck}
        />
        <StatCard
          title="Eligible Working Days"
          value="100 Days"
          description="Semester V Total"
          icon={CalendarCheck}
        />
        <StatCard
          title="Approved Exemption Days"
          value="4 Days"
          description="Excluded from Denominator"
          icon={ShieldCheck}
        />
        <StatCard
          title="Total Days Present"
          value="83 Days"
          description="Verified on Edge SQLite"
          icon={CalendarCheck}
        />
      </div>

      {/* Attendance History Audit Log */}
      <div className="rounded-xl border bg-card p-6 shadow-sm">
        <h3 className="text-base font-semibold mb-3">Hardware &amp; Attendance Event Audit Trail</h3>
        <div className="space-y-2 text-xs">
          <div className="flex justify-between border-b pb-2">
            <span>2026-11-13 (Today) • 09:12 AM</span>
            <StatusBadge status="PRESENT" />
          </div>
          <div className="flex justify-between border-b pb-2">
            <span>2026-11-12 • 09:08 AM</span>
            <StatusBadge status="PRESENT" />
          </div>
          <div className="flex justify-between border-b pb-2">
            <span>2026-11-11 • 09:28 AM</span>
            <StatusBadge status="LATE" />
          </div>
          <div className="flex justify-between border-b pb-2">
            <span>2026-11-10 • No scan recorded</span>
            <StatusBadge status="ABSENT" />
          </div>
          <div className="flex justify-between">
            <span>2026-11-09 • 09:01 AM</span>
            <StatusBadge status="PRESENT" />
          </div>
        </div>
      </div>
    </div>
  );
}

