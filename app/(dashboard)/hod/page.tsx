"use client";

import { useSession } from "next-auth/react";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { MOCK_FACULTY, MOCK_HARDWARE_NODES, MOCK_SECURITY_FLAGS } from "@/lib/mock-data";
import {
  Users,
  Building,
  CalendarCheck,
  AlertTriangle,
  BookOpen,
  ArrowRight,
  Shield,
  FileBarChart,
  Cpu,
} from "lucide-react";
import Link from "next/link";

export default function HODDashboard() {
  const { data: session } = useSession();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Department of Computer Engineering"
        description="Head of Department (HOD) Administrative Portal • Dr. Suresh Patil"
      >
        <div className="flex items-center gap-2">
          <Link href="/hod/reports">
            <Button variant="outline" size="sm">
              <FileBarChart className="mr-2 h-4 w-4" /> Export Reports
            </Button>
          </Link>
          <Link href="/hod/policies">
            <Button size="sm">
              Configure Policies
            </Button>
          </Link>
        </div>
      </PageHeader>

      {/* Stats Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Overall Department Attendance"
          value="88.2%"
          description="Across FE, SE, TE & BE cohorts"
          icon={CalendarCheck}
          trend={{ value: 1.8, isPositive: true }}
        />
        <StatCard
          title="Faculty Present Today"
          value="4 / 5"
          description="1 Faculty on Approved Leave"
          icon={Building}
        />
        <StatCard
          title="Lectures Conducted Today"
          value="18 Slots"
          description="1 Auto-closed • 1 Substituted"
          icon={BookOpen}
        />
        <StatCard
          title="Security / Deficit Flags"
          value="2 Pending"
          description="1 Hardware Replay • 1 QR Mismatch"
          icon={Shield}
          className="border-amber-300 bg-amber-50/20"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Today's Faculty Presence List */}
        <div className="lg:col-span-2 rounded-xl border bg-card p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-semibold">Today&apos;s Faculty Presence (Faculty Room QR)</h2>
              <p className="text-xs text-muted-foreground">Section 9.1: Daily check-in timestamps and early exit tracking</p>
            </div>
            <Link href="/hod/faculty/attendance" className="text-xs text-primary hover:underline flex items-center gap-1">
              Full Register <ArrowRight className="h-3 w-3" />
            </Link>
          </div>

          <div className="space-y-3">
            {MOCK_FACULTY.map((faculty) => (
              <div key={faculty.id} className="flex items-center justify-between border rounded-lg p-3 hover:bg-muted/30">
                <div>
                  <div className="font-semibold text-sm">{faculty.name}</div>
                  <div className="text-xs text-muted-foreground">
                    {faculty.designation} • {faculty.employeeId}
                  </div>
                  <div className="text-[11px] text-muted-foreground mt-0.5">
                    Subjects: {faculty.subjects.join(", ")}
                  </div>
                </div>
                <div className="text-right space-y-1">
                  <StatusBadge status={faculty.todayPresence} />
                  <div className="text-[11px] text-muted-foreground font-mono">
                    Check-in: {faculty.checkIn}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Review Panels */}
        <div className="space-y-6">
          {/* Hardware & Edge Status */}
          <div className="rounded-xl border bg-card p-5 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold flex items-center gap-1.5">
                <Cpu className="h-4 w-4 text-primary" /> ESP32-S3 Hardware Status
              </h3>
              <span className="text-[10px] font-bold text-green-600 bg-green-100 px-2 py-0.5 rounded-full">
                Edge Active
              </span>
            </div>
            <div className="text-xs text-muted-foreground space-y-1.5">
              <div className="flex justify-between">
                <span>Central Node (Lab 301):</span>
                <span className="font-medium text-foreground">ONLINE (v2.1)</span>
              </div>
              <div className="flex justify-between">
                <span>Edge Daemon (Lab PC):</span>
                <span className="font-medium text-foreground">SQLite WAL Sync</span>
              </div>
              <div className="flex justify-between">
                <span>Buffered Events:</span>
                <span className="font-medium text-foreground">0 (All Synced)</span>
              </div>
            </div>
          </div>

          {/* Security & Audit Summary */}
          <div className="rounded-xl border border-destructive/20 bg-destructive/5 p-5 space-y-2">
            <div className="flex items-center gap-2 text-destructive font-semibold text-xs">
              <AlertTriangle className="h-4 w-4" />
              <span>Anti-Proxy Security Audit (Section 16.6)</span>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              1 high-risk cryptographic nonce replay flagged from an unregistered MAC address. No student account suspended.
            </p>
            <Link href="/hod/security" className="inline-block pt-1 text-xs text-primary font-medium hover:underline">
              Review Security Flags →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

