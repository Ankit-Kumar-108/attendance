"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { StatCard } from "@/components/shared/stat-card";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { MOCK_FACULTY, MOCK_TIMETABLE_TODAY } from "@/lib/mock-data";
import {
  CalendarCheck,
  Clock,
  Play,
  Square,
  Building,
  CheckCircle2,
  CalendarOff,
  Sparkles,
  QrCode,
} from "lucide-react";
import { toast } from "sonner";
import Link from "next/link";

export default function FacultyDashboard() {
  const { data: session } = useSession();
  const currentFaculty = MOCK_FACULTY[2]; // Prof. Anjali Verma

  // Faculty Daily Presence (Faculty Room QR) state
  const [presenceMarked, setPresenceMarked] = useState(true);
  const [checkInTime, setCheckInTime] = useState("09:02 AM");
  const [checkOutTime, setCheckOutTime] = useState<string | null>(null);

  // Active Lecture state
  const [activeLectureId, setActiveLectureId] = useState<string | null>("tt_2");

  const handlePresenceScan = () => {
    if (!presenceMarked) {
      setPresenceMarked(true);
      setCheckInTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
      toast.success("Daily presence marked via Faculty Room QR!");
    } else {
      setCheckOutTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
      toast.info("Early departure / checkout recorded. Sent for HOD approval.");
    }
  };

  const handleLectureToggle = (id: string, name: string) => {
    if (activeLectureId === id) {
      setActiveLectureId(null);
      toast.success(`Lecture "${name}" closed. Actual end time & duration recorded.`);
    } else {
      setActiveLectureId(id);
      toast.success(`Lecture "${name}" started! Classroom QR verified.`);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Welcome, ${session?.user?.name || "Professor"}!`}
        description="Department of Computer Engineering • Assistant Professor"
      >
        <Link href="/faculty/manual-lecture">
          <Button variant="outline" size="sm">
            Manual Lecture Fallback
          </Button>
        </Link>
      </PageHeader>

      {/* Faculty Daily Presence Module (Section 9.1) */}
      <div className="rounded-xl border bg-card p-6 shadow-sm">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Building className="h-6 w-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold">Faculty Room Daily Presence</h2>
                <StatusBadge status={presenceMarked ? "PRESENT" : "ABSENT"} />
              </div>
              <p className="text-xs text-muted-foreground mt-0.5">
                {presenceMarked
                  ? `Checked in at ${checkInTime} • Auto-close scheduled at 05:00 PM`
                  : "Scan Faculty Room QR code upon arrival before 09:15 AM"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant={presenceMarked ? "outline" : "default"}
              onClick={handlePresenceScan}
            >
              <QrCode className="mr-2 h-4 w-4" />
              {presenceMarked ? "Scan Departure / Early Exit" : "Scan Faculty Room QR"}
            </Button>
          </div>
        </div>
      </div>

      {/* KPI Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Today's Presence"
          value={presenceMarked ? "PRESENT" : "ABSENT"}
          description={`Entry recorded at ${checkInTime}`}
          icon={CalendarCheck}
        />
        <StatCard
          title="Scheduled Lectures"
          value="3 Classes"
          description="CS302, CS305P, CS302P"
          icon={Clock}
        />
        <StatCard
          title="Substitutions Assigned"
          value="0 Pending"
          description="All lectures covered"
          icon={CheckCircle2}
        />
        <StatCard
          title="Casual Leave Balance"
          value="8 Days"
          description="Available for current academic term"
          icon={CalendarOff}
        />
      </div>

      {/* Today's Teaching Sessions */}
      <div className="rounded-xl border bg-card p-6 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-base font-semibold">Today&apos;s Lectures &amp; Teaching Register</h2>
            <p className="text-xs text-muted-foreground">
              Classroom QR starts &amp; closes the session timer automatically (Section 10.2)
            </p>
          </div>
          <Link href="/faculty/timetable" className="text-xs text-primary hover:underline">
            View Weekly Schedule
          </Link>
        </div>

        <div className="space-y-3">
          {MOCK_TIMETABLE_TODAY.slice(0, 3).map((lecture) => {
            const isLive = activeLectureId === lecture.id;
            return (
              <div
                key={lecture.id}
                className={`flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 rounded-lg border p-4 transition ${
                  isLive ? "border-primary bg-primary/5" : "hover:bg-muted/30"
                }`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-lg ${
                      isLive ? "bg-primary text-primary-foreground animate-pulse" : "bg-muted text-muted-foreground"
                    }`}
                  >
                    <Clock className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-semibold">{lecture.subject}</h3>
                      <StatusBadge status={isLive ? "IN_PROGRESS" : lecture.status} />
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {lecture.time} • {lecture.room} (Academic Year: {lecture.year})
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    variant={isLive ? "destructive" : "default"}
                    onClick={() => handleLectureToggle(lecture.id, lecture.subject)}
                  >
                    {isLive ? (
                      <>
                        <Square className="mr-2 h-4 w-4" /> Close Lecture (Scan Out)
                      </>
                    ) : (
                      <>
                        <Play className="mr-2 h-4 w-4" /> Start Lecture (Scan QR)
                      </>
                    )}
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Specification Guideline Notice */}
      <div className="rounded-xl border border-muted bg-muted/20 p-4 text-xs text-muted-foreground space-y-1">
        <div className="flex items-center gap-1.5 font-semibold text-foreground">
          <Sparkles className="h-4 w-4 text-primary" />
          <span>Section 10.3 Automatic Lecture Closure Note:</span>
        </div>
        <p>
          If you forget to scan the classroom QR before departing, the lecture automatically closes at the scheduled end time and is stamped as <em>Auto-closed</em> in the official department teaching register.
        </p>
      </div>
    </div>
  );
}

