"use client";

import { use, useEffect, useState } from "react";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import {
  CalendarCheck,
  ArrowLeft,
  AlertTriangle,
  ShieldCheck,
} from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
import { TableSkeleton } from "@/components/shared/loading-skeleton";
import { EmptyState } from "@/components/shared/empty-state";

interface PageProps {
  params: Promise<{ studentId: string }>;
}

interface StudentAttendance {
  id: string;
  enrollmentNo: string;
  rollNo: string;
  batchId: string | null;
  user: {
    name: string;
    email: string;
    phone: string | null;
    avatarUrl: string | null;
  };
  batch: {
    name: string;
  };
  section: {
    name: string | null;
  };
  academicYear: {
    name: string;
    year: string;
  };
  dailyAttendance: {
    id: string;
    date: string;
    status: string;
    remarks: string | null;
    markedAt: string | null;
  }[];
  stats: {
    totalDays: number;
    exemptedDays: number;
    presentDays: number;
    attendancePercentage: number;
  };
}

export default function TGStudentAttendanceDetailPage({ params }: PageProps) {
  const [data, setData] = useState<StudentAttendance | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const resolvedParams = use(params);

  useEffect(() => {
    const fetchStudentData = async () => {
      try {
        setIsLoading(true);
        const res = await fetch(`/api/tg/students/${resolvedParams.studentId}`);

        if (!res.ok) {
          toast.error("Fetch Failed");
          console.error("Error");
          return;
        }

        const result = (await res.json()) as {data: StudentAttendance};
        setData(result.data ?? null);
      } catch (error) {
        console.error("Error fetching student");
        toast.error("Error fetching student");
      } finally {
        setIsLoading(false);
      }
    };
    fetchStudentData();
  }, [resolvedParams.studentId]);

  if (isLoading) return <TableSkeleton rows={5} columns={3} />;
  if (!data) {
    return (
      <EmptyState
        title="Student Not Found"
        description="Could not load this student's attendance record."
      />
    );
  }

  const isDeficit = data.stats.attendancePercentage < 75;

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
        title={`${data?.user.name} (${data?.rollNo})`}
        description={`Enrollment No: ${data?.enrollmentNo} • Academic Year: ${data?.academicYear.year} • Batch: ${data?.batch.name}`}
      />

      {isDeficit && (
        <div className="rounded-xl border border-destructive/40 bg-destructive/10 p-4 text-destructive flex items-center gap-3">
          <AlertTriangle className="h-5 w-5 shrink-0" />
          <div className="text-sm">
            <p className="font-semibold">Attendance Warning Level Triggered</p>
            <p className="text-xs opacity-90">
              Student has {data?.stats.attendancePercentage}% cumulative
              attendance. Institution requires 75.00% minimum for final
              examination admission.
            </p>
          </div>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Overall Attendance"
          value={`${data?.stats.attendancePercentage}%`}
          description={
            isDeficit ? "Below Required 75%" : "Eligible for Term End Exams"
          }
          icon={CalendarCheck}
        />
        <StatCard
          title="Eligible Working Days"
          value={data?.stats.totalDays}
          description="Semester V Total"
          icon={CalendarCheck}
        />
        <StatCard
          title="Approved Exemption Days"
          value={data?.stats.exemptedDays}
          description="Excluded from Denominator"
          icon={ShieldCheck}
        />
        <StatCard
          title="Total Days Present"
          value={data?.stats.presentDays}
          description="Verified on Edge SQLite"
          icon={CalendarCheck}
        />
      </div>

      {/* Attendance History Audit Log */}
      <div className="rounded-xl border bg-card p-6 shadow-sm">
        <h3 className="text-base font-semibold mb-3">
          Hardware &amp; Attendance Event Audit Trail
        </h3>
        {data?.dailyAttendance.length === 0 ? (
          <p className="text-muted-foreground">No attendance records yet.</p>
        ) : (
          data?.dailyAttendance.map((entry) => (
            <div
              key={entry.id}
              className="py-2 flex justify-between items-center border-b last:border-0 pb-2 gap-2"
            >
              <div>
                <div className="font-medium">
                  {new Date(entry.date).toDateString()}
                </div>
                {entry.remarks && (
                  <div className="text-muted-foreground">{entry.remarks}</div>
                )}
              </div>
              <StatusBadge status={entry.status} />
            </div>
          ))
        )}
      </div>
    </div>
  );
}
