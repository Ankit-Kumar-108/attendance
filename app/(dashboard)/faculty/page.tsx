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
  QrCode,
  BookOpen,
  Maximize2,
  Shield,
  Users,
  ClipboardCheck,
  AlertTriangle,
} from "lucide-react";
import { toast } from "sonner";
import Link from "next/link";
import { QrPunchModal } from "@/components/attendance/qr-punch-modal";
import { DynamicQrBeaconModal } from "@/components/attendance/dynamic-qr-beacon";
import { LiveInClassRollCall } from "@/components/faculty/live-roll-call";

export default function FacultyDashboard() {
  const { data: session } = useSession();
  const currentFaculty = MOCK_FACULTY[2];
  const isTG = Boolean(session?.user?.isTG) || session?.user?.role === "TG";
  const isHOD = session?.user?.role === "HOD";

  // Faculty Daily Presence state
  const [presenceMarked, setPresenceMarked] = useState(true);
  const [checkInTime, setCheckInTime] = useState("09:02 AM");
  const [checkOutTime, setCheckOutTime] = useState<string | null>(null);

  // Modals
  const [isPunchModalOpen, setIsPunchModalOpen] = useState(false);
  const [isBeaconModalOpen, setIsBeaconModalOpen] = useState(false);

  // Active Lecture state
  const [activeLectureId, setActiveLectureId] = useState<string | null>("tt_2");

  const handlePresenceScan = () => {
    setIsPunchModalOpen(true);
  };

  const handlePunchSuccess = (punch: { room: string; time: string }) => {
    setPresenceMarked(true);
    setCheckInTime(punch.time);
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
        description={`Department of Computer Engineering • ${
          isHOD ? "Head of Department (Teaching View)" : isTG ? "Faculty & Teacher Guardian" : "Faculty Portal"
        }`}
      >
        <div className="flex flex-wrap items-center gap-2">
          <Button onClick={() => setIsBeaconModalOpen(true)} size="sm" className="shadow-md">
            <Maximize2 className="mr-2 h-4 w-4" /> Project Classroom QR
          </Button>
          <Link href="/faculty/course-file">
            <Button variant="outline" size="sm">
              <BookOpen className="mr-2 h-4 w-4" /> Course File &amp; NBA
            </Button>
          </Link>
          <Link href="/faculty/manual-lecture">
            <Button variant="outline" size="sm">
              Manual Lecture
            </Button>
          </Link>
          {isHOD && (
            <Link href="/hod">
              <Button variant="secondary" size="sm">
                <Shield className="mr-1.5 h-4 w-4" /> HOD Admin Portal
              </Button>
            </Link>
          )}
        </div>
      </PageHeader>

      {isTG && (
        <div className="rounded-xl border border-primary/25 bg-primary/5 p-4 sm:p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start sm:items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Users className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-sm font-semibold">Teacher Guardian (TG) Controls</h2>
                <p className="text-xs text-muted-foreground">
                  Manage your assigned cohort&apos;s leave approvals, attendance, and deficit alerts
                </p>
              </div>
            </div>
            <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2">
              <Link href="/tg/leave-approvals">
                <Button size="xs" className="w-full sm:w-auto">
                  <ClipboardCheck className="mr-1.5 h-3.5 w-3.5" /> Leave Approvals
                </Button>
              </Link>
              <Link href="/tg/attendance-deficit">
                <Button size="xs" variant="outline" className="w-full sm:w-auto">
                  <AlertTriangle className="mr-1.5 h-3.5 w-3.5" /> Deficit List
                </Button>
              </Link>
              <Link href="/tg/attendance">
                <Button size="xs" variant="outline" className="w-full sm:w-auto">
                  Cohort Attendance
                </Button>
              </Link>
              <Link href="/tg">
                <Button size="xs" variant="ghost" className="w-full sm:w-auto">
                  TG Overview
                </Button>
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Faculty Daily Presence Module (Section 9.1) */}
      <div className="rounded-xl border bg-card p-4 sm:p-6 shadow-sm">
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

      {/* Live In-Class Roll Call Component (if active lecture running) */}
      {activeLectureId && (
        <LiveInClassRollCall
          lectureId={activeLectureId}
          lectureName="Operating Systems (CS303) - Lecture & Live Roll Call"
          roomName="Classroom 301 (TE-A)"
          onClose={() => setActiveLectureId(null)}
        />
      )}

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
      <div className="rounded-xl border bg-card p-4 sm:p-6 shadow-sm">
        <div className="flex items-center justify-between gap-2 mb-4">
          <div>
            <h2 className="text-base font-semibold">Today&apos;s Lectures &amp; Teaching Register</h2>
            <p className="text-xs text-muted-foreground">
              Classroom QR starts &amp; closes the session timer automatically (Section 10.2)
            </p>
          </div>
          <Link href="/faculty/timetable" className="text-xs text-primary hover:underline shrink-0">
            Weekly Schedule
          </Link>
        </div>

        <div className="space-y-3">
          {MOCK_TIMETABLE_TODAY.map((lecture) => {
            const isCurrentActive = activeLectureId === lecture.id;
            return (
              <div
                key={lecture.id}
                className={`flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 rounded-xl border gap-3 transition ${
                  isCurrentActive ? "border-primary bg-primary/5 shadow-sm" : "hover:bg-muted/30"
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl font-bold ${
                      isCurrentActive
                        ? "bg-primary text-primary-foreground animate-pulse"
                        : "bg-muted text-muted-foreground"
                    }`}
                  >
                    <Clock className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-semibold text-sm">{lecture.subject}</h3>
                      <StatusBadge status={isCurrentActive ? "IN_PROGRESS" : lecture.status} />
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {lecture.time} • {lecture.room} • {lecture.year}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <Button
                    size="sm"
                    className="w-full sm:w-auto"
                    variant={isCurrentActive ? "destructive" : "default"}
                    onClick={() => handleLectureToggle(lecture.id, lecture.subject)}
                  >
                    {isCurrentActive ? (
                      <>
                        <Square className="mr-1.5 h-3.5 w-3.5" /> End Lecture &amp; Close Register
                      </>
                    ) : (
                      <>
                        <Play className="mr-1.5 h-3.5 w-3.5" /> Start Lecture Roll Call
                      </>
                    )}
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Dynamic Classroom QR Beacon Modal */}
      <DynamicQrBeaconModal
        isOpen={isBeaconModalOpen}
        onClose={() => setIsBeaconModalOpen(false)}
        locationCode="QR-COMP-TE-CLASSROOM"
        roomLabel="Classroom 301 (Third Year TE-A)"
      />

      {/* QR Punch Modal for Faculty Room */}
      <QrPunchModal
        isOpen={isPunchModalOpen}
        onClose={() => setIsPunchModalOpen(false)}
        userType="FACULTY"
        userName={session?.user?.name || currentFaculty.name}
        onSuccess={handlePunchSuccess}
      />
    </div>
  );
}
