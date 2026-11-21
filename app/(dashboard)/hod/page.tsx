"use client";

import { useState } from "react";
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
  Megaphone,
  Award,
  FileX,
} from "lucide-react";
import Link from "next/link";
import { EmergencyBroadcastModal } from "@/components/hod/emergency-broadcast-modal";

export default function HODDashboard() {
  const { data: session } = useSession();
  const [isBroadcastOpen, setIsBroadcastOpen] = useState(false);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Department of Computer Engineering"
        description="Head of Department (HOD) Administrative Portal • Dr. Suresh Patil"
      >
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="destructive"
            size="sm"
            onClick={() => setIsBroadcastOpen(true)}
            className="shadow-sm font-semibold"
          >
            <Megaphone className="mr-1.5 h-4 w-4" /> Emergency Broadcast
          </Button>
          <Link href="/hod/accreditation">
            <Button variant="outline" size="sm">
              <Award className="mr-1.5 h-4 w-4" /> Accreditation Hub
            </Button>
          </Link>
          <Link href="/hod/detention-list">
            <Button variant="outline" size="sm">
              <FileX className="mr-1.5 h-4 w-4" /> Detention Order
            </Button>
          </Link>
          <Link href="/hod/policies">
            <Button size="sm">Configure Policies</Button>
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
                  <div className="text-[10px] text-muted-foreground font-mono">
                    Check-in: {faculty.checkIn}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Anti-Proxy & Security Quick View */}
        <div className="space-y-6">
          <div className="rounded-xl border bg-card p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-semibold">Security Alerts</h2>
              <Link href="/hod/security" className="text-xs text-primary hover:underline">
                View all
              </Link>
            </div>

            <div className="space-y-3">
              {MOCK_SECURITY_FLAGS.map((flag) => (
                <div key={flag.id} className="border-b pb-3 last:border-0 last:pb-0">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold text-destructive uppercase tracking-wider">
                      {flag.severity} ALERT
                    </span>
                    <span className="text-[10px] text-muted-foreground">{flag.timestamp.split(" ")[1]}</span>
                  </div>
                  <h3 className="text-xs font-semibold mt-0.5">{flag.event}</h3>
                  <p className="text-[11px] text-muted-foreground mt-1 line-clamp-2">
                    {flag.description}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div className="rounded-xl border bg-muted/40 p-4 space-y-2">
            <h3 className="text-xs font-semibold text-muted-foreground uppercase">HOD Quick Governance</h3>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <Link href="/hod/faculty/teaching-register" className="p-2 rounded-lg bg-card border hover:border-primary transition text-center font-medium">
                Teaching Register
              </Link>
              <Link href="/hod/half-day-approvals" className="p-2 rounded-lg bg-card border hover:border-primary transition text-center font-medium">
                Half-Day Approvals
              </Link>
              <Link href="/hod/academic-calendar" className="p-2 rounded-lg bg-card border hover:border-primary transition text-center font-medium">
                Academic Calendar
              </Link>
              <Link href="/hod/analytics" className="p-2 rounded-lg bg-card border hover:border-primary transition text-center font-medium">
                Term Analytics
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Emergency Broadcast Modal */}
      <EmergencyBroadcastModal
        isOpen={isBroadcastOpen}
        onClose={() => setIsBroadcastOpen(false)}
      />
    </div>
  );
}
