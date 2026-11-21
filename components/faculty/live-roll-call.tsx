"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { MOCK_STUDENTS } from "@/lib/mock-data";
import { Users, CheckCircle2, XCircle, Clock, Save, Sparkles, BookOpen, AlertTriangle } from "lucide-react";
import { toast } from "sonner";

interface LiveRollCallProps {
  lectureId: string;
  lectureName: string;
  roomName: string;
  onClose?: () => void;
}

export function LiveInClassRollCall({
  lectureId,
  lectureName,
  roomName,
  onClose,
}: LiveRollCallProps) {
  // Live attendance state for the lecture students
  const [students, setStudents] = useState(
    MOCK_STUDENTS.map((s, idx) => ({
      ...s,
      lectureStatus: idx === 2 ? "ABSENT" : idx === 1 ? "LATE" : "PRESENT",
      punchMethod: idx === 2 ? "No Punch" : "BLE ESP32-S3 Beacon",
      punchTime: idx === 2 ? "-" : `09:${10 + idx} AM`,
    }))
  );

  const [topicCovered, setTopicCovered] = useState("Spanning Tree Protocol (STP) & Rapid STP convergence (802.1w)");
  const [unitNumber, setUnitNumber] = useState("Unit 3: Data Link Layer & LANs");
  const [learningOutcome, setLearningOutcome] = useState("CO3: Configure redundant layer-2 topologies without broadcast storms");

  const handleToggleStatus = (id: string, newStatus: "PRESENT" | "LATE" | "ABSENT") => {
    setStudents(
      students.map((s) =>
        s.id === id
          ? {
              ...s,
              lectureStatus: newStatus,
              punchMethod: "Faculty Manual In-Class Override",
              punchTime: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
            }
          : s
      )
    );
  };

  const handleSaveSession = () => {
    toast.success(
      `Lecture "${lectureName}" progress & roll call locked! Logged to Department Teaching Register and NBA Course File.`
    );
    if (onClose) onClose();
  };

  const presentCount = students.filter((s) => s.lectureStatus === "PRESENT").length;
  const lateCount = students.filter((s) => s.lectureStatus === "LATE").length;
  const absentCount = students.filter((s) => s.lectureStatus === "ABSENT").length;

  return (
    <div className="rounded-2xl border-2 border-primary/30 bg-card p-6 shadow-lg space-y-6 animate-in fade-in duration-200">
      {/* Active Session Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b pb-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-green-100 text-green-800 dark:bg-green-950/40 dark:text-green-300 text-xs font-bold mb-1">
            <span className="flex h-2 w-2 rounded-full bg-green-500 animate-ping" />
            <span>LIVE SESSION IN PROGRESS</span>
          </div>
          <h2 className="text-lg font-bold text-foreground">{lectureName}</h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            {roomName} • Division TE-A • Live ESP32-S3 BLE GATT &amp; QR Ingestion
          </p>
        </div>

        {/* Live Counters */}
        <div className="flex items-center gap-2">
          <div className="rounded-lg bg-green-500/10 text-green-700 dark:text-green-300 px-3 py-1.5 text-center">
            <span className="block text-xs font-semibold">Present</span>
            <span className="font-mono text-base font-black">{presentCount}</span>
          </div>
          <div className="rounded-lg bg-yellow-500/10 text-yellow-700 dark:text-yellow-300 px-3 py-1.5 text-center">
            <span className="block text-xs font-semibold">Late</span>
            <span className="font-mono text-base font-black">{lateCount}</span>
          </div>
          <div className="rounded-lg bg-red-500/10 text-red-700 dark:text-red-300 px-3 py-1.5 text-center">
            <span className="block text-xs font-semibold">Absent</span>
            <span className="font-mono text-base font-black">{absentCount}</span>
          </div>
        </div>
      </div>

      {/* In-Class Student Attendance Matrix */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-bold flex items-center gap-2">
            <Users className="h-4 w-4 text-primary" />
            <span>Live Student Roll Call (Click status to quick-override)</span>
          </h3>
          <span className="text-xs text-muted-foreground font-mono">
            {students.length} Enrolled Students
          </span>
        </div>

        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {students.map((student) => {
            const isPresent = student.lectureStatus === "PRESENT";
            const isLate = student.lectureStatus === "LATE";
            const isAbsent = student.lectureStatus === "ABSENT";

            return (
              <div
                key={student.id}
                className={`rounded-xl border p-3 flex flex-col justify-between space-y-2 transition ${
                  isPresent
                    ? "border-green-300/50 bg-green-50/20 dark:bg-green-950/10"
                    : isLate
                    ? "border-yellow-300/50 bg-yellow-50/20 dark:bg-yellow-950/10"
                    : "border-red-300/50 bg-red-50/20 dark:bg-red-950/10"
                }`}
              >
                <div className="flex items-start justify-between">
                  <div>
                    <h4 className="text-xs font-bold line-clamp-1">{student.name}</h4>
                    <p className="text-[10px] text-muted-foreground font-mono">{student.rollNo}</p>
                  </div>
                  <span className="text-[10px] font-mono text-muted-foreground">{student.punchTime}</span>
                </div>

                {/* Status Toggle Buttons */}
                <div className="grid grid-cols-3 gap-1 pt-1 border-t border-border/50">
                  <button
                    type="button"
                    onClick={() => handleToggleStatus(student.id, "PRESENT")}
                    className={`text-[10px] py-1 rounded font-bold transition ${
                      isPresent ? "bg-green-600 text-white shadow" : "bg-muted text-muted-foreground hover:bg-muted/80"
                    }`}
                  >
                    P
                  </button>
                  <button
                    type="button"
                    onClick={() => handleToggleStatus(student.id, "LATE")}
                    className={`text-[10px] py-1 rounded font-bold transition ${
                      isLate ? "bg-yellow-600 text-white shadow" : "bg-muted text-muted-foreground hover:bg-muted/80"
                    }`}
                  >
                    L
                  </button>
                  <button
                    type="button"
                    onClick={() => handleToggleStatus(student.id, "ABSENT")}
                    className={`text-[10px] py-1 rounded font-bold transition ${
                      isAbsent ? "bg-red-600 text-white shadow" : "bg-muted text-muted-foreground hover:bg-muted/80"
                    }`}
                  >
                    A
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* NBA / NAAC Teaching Register & Syllabus Coverage Log */}
      <div className="rounded-xl border bg-muted/30 p-4 space-y-3">
        <div className="flex items-center gap-2 text-xs font-bold text-foreground">
          <BookOpen className="h-4 w-4 text-primary" />
          <span>Statutory Course File Log (NBA Criterion 2.6)</span>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="block text-[11px] font-semibold uppercase text-muted-foreground mb-1">
              Syllabus Unit Covered Today
            </label>
            <input
              type="text"
              value={unitNumber}
              onChange={(e) => setUnitNumber(e.target.value)}
              className="w-full rounded-lg border bg-background px-3 py-1.5 text-xs font-medium"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold uppercase text-muted-foreground mb-1">
              Course Outcome (CO) Addressed
            </label>
            <input
              type="text"
              value={learningOutcome}
              onChange={(e) => setLearningOutcome(e.target.value)}
              className="w-full rounded-lg border bg-background px-3 py-1.5 text-xs font-medium"
            />
          </div>
        </div>

        <div>
          <label className="block text-[11px] font-semibold uppercase text-muted-foreground mb-1">
            Specific Topic / Lab Hands-On Conducted
          </label>
          <input
            type="text"
            value={topicCovered}
            onChange={(e) => setTopicCovered(e.target.value)}
            className="w-full rounded-lg border bg-background px-3 py-1.5 text-xs font-medium"
          />
        </div>
      </div>

      {/* Action footer */}
      <div className="flex items-center justify-end gap-3 pt-2">
        {onClose && (
          <Button variant="outline" size="sm" onClick={onClose}>
            Close View
          </Button>
        )}
        <Button size="sm" onClick={handleSaveSession}>
          <Save className="mr-2 h-4 w-4" /> Finalize Roll Call &amp; Save to Course File
        </Button>
      </div>
    </div>
  );
}
