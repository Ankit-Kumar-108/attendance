"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { StatCard } from "@/components/shared/stat-card";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { CardSkeleton, LoadingSkeleton } from "@/components/shared/loading-skeleton";
import { Button } from "@/components/ui/button";
import { QrPunchModal } from "@/components/attendance/qr-punch-modal";
import { WhatIfAttendanceCalculator } from "@/components/student/what-if-calculator";
import { SubjectAttendanceBreakdownGrid } from "@/components/student/subject-attendance-card";
import { type CorrectionReviewItem } from "@/components/corrections/correction-review-modal";
import { type LeaveReviewItem } from "@/components/leave/leave-review-modal";
import { MOCK_TIMETABLE_TODAY } from "@/lib/mock-data";
import {
  CalendarCheck,
  AlertTriangle,
  Clock,
  Calendar,
  CheckCircle2,
  FileText,
  ArrowRight,
  Sparkles,
  QrCode,
  GraduationCap,
} from "lucide-react";
import { toast } from "sonner";

interface AttendanceRecord {
  id: string;
  date: string;
  status: string;
  markedAt: string | null;
  remarks: string | null;
}

interface AttendanceStats {
  totalDays: number;
  exemptedDays: number;
  presentDays: number;
  eligibleDays: number;
  attendancePercentage: number;
}

interface StudentNotice {
  id: string;
  type: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

const DEFAULT_STATS: AttendanceStats = {
  totalDays: 0,
  exemptedDays: 0,
  presentDays: 0,
  eligibleDays: 0,
  attendancePercentage: 0,
};

export default function StudentDashboard() {
  const { data: session } = useSession();
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [stats, setStats] = useState<AttendanceStats>(DEFAULT_STATS);
  const [leaves, setLeaves] = useState<LeaveReviewItem[]>([]);
  const [corrections, setCorrections] = useState<CorrectionReviewItem[]>([]);
  const [notices, setNotices] = useState<StudentNotice[]>([]);
  const [isQrModalOpen, setIsQrModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        setIsLoading(true);
        const [attendanceRes, leaveRes, correctionRes, noticesRes] =
          await Promise.all([
            fetch("/api/student/attendance"),
            fetch("/api/student/leaves?limit=50"),
            fetch("/api/student/corrections?limit=50"),
            fetch("/api/student/notices?limit=5"),
          ]);

        if (
          !attendanceRes.ok ||
          !leaveRes.ok ||
          !correctionRes.ok ||
          !noticesRes.ok
        ) {
          toast.error("Failed to load dashboard data");
          return;
        }

        const [attendanceJson, leaveJson, correctionJson, noticesJson] =
          (await Promise.all([
            attendanceRes.json(),
            leaveRes.json(),
            correctionRes.json(),
            noticesRes.json(),
          ])) as [
            { data: AttendanceRecord[]; stats: AttendanceStats },
            { data: LeaveReviewItem[] },
            { data: CorrectionReviewItem[] },
            { data: StudentNotice[] },
          ];

        setAttendance(attendanceJson.data ?? []);
        if (attendanceJson.stats) setStats(attendanceJson.stats);
        setLeaves(leaveJson.data ?? []);
        setCorrections(correctionJson.data ?? []);
        setNotices(noticesJson.data ?? []);
      } catch {
        toast.error("Failed to load dashboard data");
      } finally {
        setIsLoading(false);
      }
    };
    loadDashboard();
  }, []);

  const handlePunchSuccess = (punch: {
    room: string;
    time: string;
    method: string;
  }) => {
    const todayIso = new Date().toISOString();
    setAttendance((prev) => {
      const now = new Date();
      const todayKey = `${now.getUTCFullYear()}-${now.getUTCMonth()}-${now.getUTCDate()}`;
      const existingIdx = prev.findIndex((r) => {
        const d = new Date(r.date);
        return `${d.getUTCFullYear()}-${d.getUTCMonth()}-${d.getUTCDate()}` === todayKey;
      });
      if (existingIdx >= 0) {
        return prev.map((r, i) =>
          i === existingIdx ? { ...r, status: "PRESENT", markedAt: todayIso } : r
        );
      }
      return [
        {
          id: `temp_${Date.now()}`,
          date: todayIso,
          status: "PRESENT",
          markedAt: todayIso,
          remarks: `${punch.method} • ${punch.room}`,
        },
        ...prev,
      ];
    });
    toast.success(`Attendance recorded at ${punch.time}`);
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <PageHeader
          title={`Welcome back, ${session?.user?.name || "Student"}!`}
          description="Department of Computer Engineering • Loading overview..."
        />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 rounded-xl border bg-card p-6 shadow-sm">
            <LoadingSkeleton lines={5} />
          </div>
          <div className="rounded-xl border bg-card p-6 shadow-sm">
            <LoadingSkeleton lines={4} />
          </div>
        </div>
      </div>
    );
  }

  const now = new Date();
  const todayKey = `${now.getUTCFullYear()}-${now.getUTCMonth()}-${now.getUTCDate()}`;
  const todayRecord = attendance.find((r) => {
    const d = new Date(r.date);
    return `${d.getUTCFullYear()}-${d.getUTCMonth()}-${d.getUTCDate()}` === todayKey;
  });
  const todayStatus = todayRecord?.status ?? "UNMARKED";
  const todayDescription = todayRecord?.markedAt
    ? `Updated at ${new Date(todayRecord.markedAt).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      })}`
    : todayRecord
    ? todayRecord.remarks || "Recorded for today"
    : "Not yet marked today";

  const isBelowThreshold = stats.totalDays > 0 && stats.attendancePercentage < 75;
  const pendingLeavesCount = leaves.filter((l) => l.status === "PENDING_TG").length;
  const pendingCorrectionsCount = corrections.filter((c) => c.status === "PENDING").length;
  const pendingTotal = pendingLeavesCount + pendingCorrectionsCount;

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Welcome back, ${session?.user?.name || "Student"}!`}
        description="Department of Computer Engineering • Academic Overview"
      >
        <div className="flex flex-wrap items-center gap-2">
          <Button onClick={() => setIsQrModalOpen(true)} className="shadow-md">
            <QrCode className="mr-2 h-4 w-4" /> Scan Classroom QR
          </Button>
          <Link href="/student/hall-ticket">
            <Button variant="outline" size="sm">
              <GraduationCap className="mr-2 h-4 w-4" /> Hall Ticket
            </Button>
          </Link>
          <Link href="/student/attendance">
            <Button variant="outline" size="sm">
              <Calendar className="mr-2 h-4 w-4" /> Detailed Attendance
            </Button>
          </Link>
        </div>
      </PageHeader>

      {/* Attendance Deficit Warning Alert */}
      {isBelowThreshold && (
        <div className="rounded-xl border border-destructive/30 bg-destructive/10 p-4 text-destructive flex flex-col sm:flex-row sm:items-center gap-3">
          <AlertTriangle className="h-5 w-5 shrink-0" />
          <div className="flex-1 text-sm">
            <p className="font-semibold">Attendance Deficit Warning!</p>
            <p className="text-xs mt-0.5 opacity-90">
              Your overall attendance is currently {stats.attendancePercentage}%, which is below the department minimum requirement of 75%. Please contact your Teacher Guardian.
            </p>
          </div>
          <Link href="/student/corrections" className="shrink-0">
            <Button size="xs" variant="destructive" className="w-full sm:w-auto">
              Request Correction
            </Button>
          </Link>
        </div>
      )}

      {/* Quick Stats Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Overall Attendance"
          value={`${stats.attendancePercentage}%`}
          description={
            stats.totalDays === 0
              ? "No records yet"
              : isBelowThreshold
              ? "Below 75% threshold"
              : `${stats.presentDays}/${stats.eligibleDays} eligible days`
          }
          icon={CalendarCheck}
          className={
            isBelowThreshold ? "border-destructive/40 bg-destructive/5" : ""
          }
        />
        <StatCard
          title="Today's Status"
          value={todayStatus.replaceAll("_", " ")}
          description={todayDescription}
          icon={CheckCircle2}
        />
        <StatCard
          title="Approved Leaves"
          value={`${stats.exemptedDays} Days`}
          description="Excluded from formula denominator"
          icon={Calendar}
        />
        <StatCard
          title="Pending Requests"
          value={pendingTotal}
          description={`${pendingLeavesCount} leave • ${pendingCorrectionsCount} correction`}
          icon={FileText}
        />
      </div>

      {/* "What-If" Calculator Feature */}
      <WhatIfAttendanceCalculator currentPercentage={stats.attendancePercentage} />

      {/* Subject-Wise Attendance Breakdown */}
      <SubjectAttendanceBreakdownGrid />

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Today's Lectures Schedule */}
        <div className="lg:col-span-2 rounded-xl border bg-card p-5 sm:p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-semibold">
                Today&apos;s Class Schedule
              </h2>
              <p className="text-xs text-muted-foreground">
                Classroom Room 301 (TE-A)
              </p>
            </div>
            <Link
              href="/student/timetable"
              className="text-xs text-primary hover:underline flex items-center gap-1"
            >
              View Week <ArrowRight className="h-3 w-3" />
            </Link>
          </div>

          <div className="space-y-3">
            {MOCK_TIMETABLE_TODAY.map((slot) => (
              <div
                key={slot.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-lg border p-3 hover:bg-muted/40 transition"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Clock className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-sm font-medium truncate">{slot.subject}</h3>
                    <p className="text-xs text-muted-foreground truncate">
                      {slot.faculty} • {slot.room}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3 text-right pl-12 sm:pl-0 shrink-0">
                  <div className="text-xs font-medium text-muted-foreground">
                    {slot.time}
                  </div>
                  <StatusBadge status={slot.status} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Notices & Quick Actions */}
        <div className="space-y-6">
          {/* Department Notices */}
          <div className="rounded-xl border bg-card p-5 sm:p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-semibold">Notices</h2>
              <Link
                href="/student/notices"
                className="text-xs text-primary hover:underline"
              >
                View all
              </Link>
            </div>

            {notices.length === 0 ? (
              <p className="text-xs text-muted-foreground">
                No notices right now.
              </p>
            ) : (
              <div className="space-y-3">
                {notices.slice(0, 2).map((notice) => (
                  <div
                    key={notice.id}
                    className="border-b pb-3 last:border-0 last:pb-0"
                  >
                    <div className="flex items-center gap-1.5">
                      {!notice.isRead && (
                        <span className="flex h-2 w-2 rounded-full bg-primary shrink-0" />
                      )}
                      <h3 className="text-xs font-semibold line-clamp-1">
                        {notice.title}
                      </h3>
                    </div>
                    <p className="text-[11px] text-muted-foreground mt-1 line-clamp-2">
                      {notice.message}
                    </p>
                    <p className="text-[10px] text-muted-foreground mt-1">
                      {new Date(notice.createdAt).toDateString()} •{" "}
                      {notice.type.replaceAll("_", " ")}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Offline-First QR Anti-Proxy Info Card */}
          <div className="rounded-xl border border-primary/20 bg-primary/5 p-5">
            <div className="flex items-center gap-2 text-primary font-semibold text-xs mb-1">
              <Sparkles className="h-4 w-4" />
              <span>Offline-First Anti-Proxy Engine</span>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              When present in Classroom 301, the department ESP32-S3 BLE node
              and classroom QR will automatically confirm your presence even
              during an internet blackout.
            </p>
            <div className="mt-3 flex items-center justify-between text-[11px] text-muted-foreground border-t border-primary/10 pt-2">
              <span>Device: iPhone 15 (Active)</span>
              <span className="text-green-600 font-medium">
                ✓ Cryptographically Bound
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* QR Punch Modal */}
      <QrPunchModal
        isOpen={isQrModalOpen}
        onClose={() => setIsQrModalOpen(false)}
        userType="STUDENT"
        userName={session?.user?.name || "Student"}
        onSuccess={handlePunchSuccess}
      />
    </div>
  );
}
