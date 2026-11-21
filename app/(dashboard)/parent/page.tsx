"use client";

import { useSession } from "next-auth/react";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { MOCK_STUDENTS } from "@/lib/mock-data";
import {
  Users,
  CalendarCheck,
  AlertTriangle,
  CheckCircle2,
  Phone,
  Mail,
  ShieldAlert,
  ArrowRight,
  FileCheck2,
  Calendar,
} from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";

export default function ParentDashboard() {
  const { data: session } = useSession();
  const ward = MOCK_STUDENTS[0]; // Rahul Sharma
  const isBelowThreshold = ward.attendancePercentage < 75;

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Welcome, ${session?.user?.name || "Parent"}!`}
        description="Department of Computer Engineering • Official Parent / Guardian Monitoring Portal"
      >
        <Link href="/parent/contact">
          <Button size="sm">
            <Phone className="mr-2 h-4 w-4" /> Contact Teacher Guardian
          </Button>
        </Link>
      </PageHeader>

      {/* Ward Profile Banner */}
      <div className="rounded-2xl border bg-card p-6 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary font-bold text-xl">
            RS
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-foreground">Ward: {ward.name}</h2>
              <span className="font-mono text-xs font-semibold px-2.5 py-0.5 rounded-full bg-muted text-muted-foreground">
                Roll: {ward.rollNo} • {ward.enrollmentNo}
              </span>
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">
              Third Year Computer Engineering (TE - Batch A) • Academic Year 2024-25
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-right">
            <span className="text-xs text-muted-foreground block">Exam Clearance Status</span>
            <span
              className={`text-sm font-bold ${
                isBelowThreshold ? "text-destructive" : "text-green-600 dark:text-green-400"
              }`}
            >
              {isBelowThreshold ? "Attendance Deficit (<75%)" : "Safe & Eligible for SEE Exams"}
            </span>
          </div>
        </div>
      </div>

      {/* Deficit Alert if below 75 */}
      {isBelowThreshold && (
        <div className="rounded-xl border border-destructive/40 bg-destructive/10 p-4 text-destructive flex items-center justify-between">
          <div className="flex items-center gap-3">
            <AlertTriangle className="h-5 w-5 shrink-0" />
            <div>
              <p className="font-semibold text-sm">Attendance Deficit Warning Notice Pending!</p>
              <p className="text-xs opacity-90 mt-0.5">
                Your ward&apos;s cumulative attendance has dropped below the statutory university requirement of 75.0%. Please acknowledge the official notice.
              </p>
            </div>
          </div>
          <Link href="/parent/notices">
            <Button size="xs" variant="destructive">
              Acknowledge Notice
            </Button>
          </Link>
        </div>
      )}

      {/* Quick Stats Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Ward's Overall Attendance"
          value={`${ward.attendancePercentage}%`}
          description={isBelowThreshold ? "Below minimum 75%" : "Exceeds 75% requirement"}
          icon={CalendarCheck}
          trend={{ value: 2.4, isPositive: true }}
          className={isBelowThreshold ? "border-destructive/40 bg-destructive/5" : ""}
        />
        <StatCard
          title="Today's Presence"
          value={ward.status}
          description="Punched at 09:12 AM (Room 301)"
          icon={CheckCircle2}
        />
        <StatCard
          title="Approved Sick / Duty Days"
          value="3 Days"
          description="Documented &amp; condoned by TG"
          icon={Calendar}
        />
        <StatCard
          title="Pending Notices"
          value="0"
          description="All university circulars acknowledged"
          icon={FileCheck2}
        />
      </div>

      {/* Grid: Teacher Guardian Details & Recent Log */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Assigned Teacher Guardian Card */}
        <div className="rounded-2xl border bg-card p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-2 border-b pb-3">
            <Users className="h-5 w-5 text-primary" />
            <h2 className="text-base font-bold">Assigned Teacher Guardian</h2>
          </div>

          <div className="space-y-3 text-xs">
            <div>
              <span className="text-muted-foreground block">Faculty Mentor:</span>
              <span className="text-sm font-bold text-foreground">Dr. Rajesh Kulkarni</span>
              <span className="text-muted-foreground block text-[11px]">Associate Professor (TE Guardian)</span>
            </div>

            <div>
              <span className="text-muted-foreground block">Direct Phone:</span>
              <a href="tel:+919876543212" className="font-mono text-primary font-semibold hover:underline">
                +91 98765 43212
              </a>
            </div>

            <div>
              <span className="text-muted-foreground block">Office Email:</span>
              <a href="mailto:tg@department.edu" className="font-mono text-muted-foreground hover:text-foreground">
                tg@department.edu
              </a>
            </div>

            <div className="pt-2">
              <Link href="/parent/contact">
                <Button size="sm" variant="outline" className="w-full">
                  Request Counseling Meeting
                </Button>
              </Link>
            </div>
          </div>
        </div>

        {/* Recent Punch Activity */}
        <div className="lg:col-span-2 rounded-2xl border bg-card p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b pb-3">
            <div>
              <h2 className="text-base font-bold">Recent In-Campus Attendance Activity</h2>
              <p className="text-xs text-muted-foreground">Classroom ESP32-S3 BLE &amp; QR verification timestamps</p>
            </div>
            <Link href="/parent/attendance" className="text-xs text-primary hover:underline flex items-center gap-1">
              Full Month View <ArrowRight className="h-3 w-3" />
            </Link>
          </div>

          <div className="space-y-2">
            {[
              { date: "Today, Nov 13", time: "09:12 AM", status: "PRESENT", room: "Classroom 301 (TE-A)", method: "BLE Node Challenge" },
              { date: "Yesterday, Nov 12", time: "09:08 AM", status: "PRESENT", room: "Classroom 301 (TE-A)", method: "Classroom QR" },
              { date: "Wednesday, Nov 11", time: "09:28 AM", status: "LATE", room: "Classroom 301 (TE-A)", method: "Late Arrival (>15 min)" },
              { date: "Tuesday, Nov 10", time: "-", status: "ABSENT", room: "Classroom 301", method: "No punch recorded" },
              { date: "Monday, Nov 09", time: "09:01 AM", status: "PRESENT", room: "Classroom 301 (TE-A)", method: "BLE Node Challenge" },
            ].map((p, i) => (
              <div key={i} className="flex items-center justify-between p-3 rounded-xl border hover:bg-muted/30 transition text-xs">
                <div>
                  <span className="font-bold text-foreground">{p.date}</span>
                  <div className="text-[11px] text-muted-foreground">{p.room} • {p.method}</div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-mono text-muted-foreground">{p.time}</span>
                  <StatusBadge status={p.status} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
