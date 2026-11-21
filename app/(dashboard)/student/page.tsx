"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { StatCard } from "@/components/shared/stat-card";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { MOCK_STUDENTS, MOCK_TIMETABLE_TODAY, MOCK_NOTICES } from "@/lib/mock-data";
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
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { QrPunchModal } from "@/components/attendance/qr-punch-modal";
import { WhatIfAttendanceCalculator } from "@/components/student/what-if-calculator";
import { SubjectAttendanceBreakdownGrid } from "@/components/student/subject-attendance-card";

export default function StudentDashboard() {
  const { data: session } = useSession();
  const [currentStudent, setCurrentStudent] = useState(MOCK_STUDENTS[0]); // Rahul Sharma
  const [isQrModalOpen, setIsQrModalOpen] = useState(false);
  const isBelowThreshold = currentStudent.attendancePercentage < 75;

  const handlePunchSuccess = (punch: { room: string; time: string; method: string }) => {
    setCurrentStudent((prev) => ({
      ...prev,
      status: "PRESENT",
      lastSeen: `Today, ${punch.time}`,
    }));
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Welcome back, ${session?.user?.name || "Student"}!`}
        description="Department of Computer Engineering • Academic Year 2024-25"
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
        <div className="rounded-xl border border-destructive/30 bg-destructive/10 p-4 text-destructive flex items-start gap-3">
          <AlertTriangle className="h-5 w-5 shrink-0 mt-0.5" />
          <div className="flex-1 text-sm">
            <p className="font-semibold">Attendance Deficit Warning!</p>
            <p className="text-xs mt-0.5 opacity-90">
              Your overall attendance is currently {currentStudent.attendancePercentage}%, which is below the department minimum requirement of 75%. Please contact your Teacher Guardian (Dr. Rajesh Kulkarni).
            </p>
          </div>
          <Link href="/student/corrections">
            <Button size="xs" variant="destructive">
              Request Correction
            </Button>
          </Link>
        </div>
      )}

      {/* Quick Stats Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Overall Attendance"
          value={`${currentStudent.attendancePercentage}%`}
          description={isBelowThreshold ? "Below 75% threshold" : "Safe & Eligible for Exams"}
          icon={CalendarCheck}
          trend={{ value: 2.4, isPositive: true }}
          className={isBelowThreshold ? "border-destructive/40 bg-destructive/5" : ""}
        />
        <StatCard
          title="Today's Status"
          value={currentStudent.status}
          description={currentStudent.status === "PRESENT" ? "Punched at 09:12 AM" : "Not yet punched"}
          icon={CheckCircle2}
        />
        <StatCard
          title="Approved Leaves"
          value="3 Days"
          description="Excluded from formula denominator"
          icon={Calendar}
        />
        <StatCard
          title="Pending Requests"
          value="1"
          description="1 Leave Application with TG"
          icon={FileText}
        />
      </div>

      {/* "What-If" Calculator Feature */}
      <WhatIfAttendanceCalculator currentPercentage={currentStudent.attendancePercentage} />

      {/* Subject-Wise Attendance Breakdown */}
      <SubjectAttendanceBreakdownGrid />

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Today's Lectures Schedule */}
        <div className="lg:col-span-2 rounded-xl border bg-card p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-semibold">Today&apos;s Class Schedule</h2>
              <p className="text-xs text-muted-foreground">Classroom Room 301 (TE-A)</p>
            </div>
            <Link href="/student/timetable" className="text-xs text-primary hover:underline flex items-center gap-1">
              View Week <ArrowRight className="h-3 w-3" />
            </Link>
          </div>

          <div className="space-y-3">
            {MOCK_TIMETABLE_TODAY.map((slot) => (
              <div
                key={slot.id}
                className="flex items-center justify-between rounded-lg border p-3 hover:bg-muted/40 transition"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Clock className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-medium">{slot.subject}</h3>
                    <p className="text-xs text-muted-foreground">
                      {slot.faculty} • {slot.room}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3 text-right">
                  <div className="text-xs font-medium text-muted-foreground">{slot.time}</div>
                  <StatusBadge status={slot.status} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Notices & Quick Actions */}
        <div className="space-y-6">
          {/* Department Notices */}
          <div className="rounded-xl border bg-card p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-semibold">Notices</h2>
              <Link href="/student/notices" className="text-xs text-primary hover:underline">
                View all
              </Link>
            </div>

            <div className="space-y-3">
              {MOCK_NOTICES.slice(0, 2).map((notice) => (
                <div key={notice.id} className="border-b pb-3 last:border-0 last:pb-0">
                  <div className="flex items-center gap-1.5">
                    {notice.important && (
                      <span className="flex h-2 w-2 rounded-full bg-destructive" />
                    )}
                    <h3 className="text-xs font-semibold line-clamp-1">{notice.title}</h3>
                  </div>
                  <p className="text-[11px] text-muted-foreground mt-1 line-clamp-2">
                    {notice.content}
                  </p>
                  <p className="text-[10px] text-muted-foreground mt-1">{notice.date} • {notice.sender}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Offline-First QR Anti-Proxy Info Card */}
          <div className="rounded-xl border border-primary/20 bg-primary/5 p-5">
            <div className="flex items-center gap-2 text-primary font-semibold text-xs mb-1">
              <Sparkles className="h-4 w-4" />
              <span>Offline-First Anti-Proxy Engine</span>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              When present in Classroom 301, the department ESP32-S3 BLE node and classroom QR will automatically confirm your presence even during an internet blackout.
            </p>
            <div className="mt-3 flex items-center justify-between text-[11px] text-muted-foreground border-t border-primary/10 pt-2">
              <span>Device: iPhone 15 (Active)</span>
              <span className="text-green-600 font-medium">✓ Cryptographically Bound</span>
            </div>
          </div>
        </div>
      </div>

      {/* QR Punch Modal */}
      <QrPunchModal
        isOpen={isQrModalOpen}
        onClose={() => setIsQrModalOpen(false)}
        userType="STUDENT"
        userName={currentStudent.name}
        onSuccess={handlePunchSuccess}
      />
    </div>
  );
}
