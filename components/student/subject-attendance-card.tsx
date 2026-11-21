"use client";

import { BookOpen, User, CheckCircle2, AlertTriangle } from "lucide-react";
import { StatusBadge } from "@/components/shared/status-badge";

export interface SubjectAttendanceItem {
  id: string;
  code: string;
  name: string;
  type: "THEORY" | "PRACTICAL" | "TUTORIAL";
  faculty: string;
  conducted: number;
  attended: number;
  percentage: number;
  syllabusCovered: number;
}

export const MOCK_SUBJECT_ATTENDANCE: SubjectAttendanceItem[] = [
  {
    id: "sub_cn",
    code: "CS302",
    name: "Computer Networks",
    type: "THEORY",
    faculty: "Prof. Anjali Verma",
    conducted: 32,
    attended: 28,
    percentage: 87.5,
    syllabusCovered: 78,
  },
  {
    id: "sub_os",
    code: "CS303",
    name: "Operating Systems",
    type: "THEORY",
    faculty: "Dr. Rajesh Kulkarni",
    conducted: 30,
    attended: 27,
    percentage: 90.0,
    syllabusCovered: 82,
  },
  {
    id: "sub_se",
    code: "CS304",
    name: "Software Engineering",
    type: "THEORY",
    faculty: "Prof. Manish Shinde",
    conducted: 28,
    attended: 19,
    percentage: 67.8, // Below 75
    syllabusCovered: 70,
  },
  {
    id: "sub_ml",
    code: "CS306",
    name: "Machine Learning",
    type: "THEORY",
    faculty: "Prof. Deepa Iyer",
    conducted: 26,
    attended: 23,
    percentage: 88.4,
    syllabusCovered: 75,
  },
  {
    id: "sub_dblab",
    code: "CS305P",
    name: "Database Systems Lab",
    type: "PRACTICAL",
    faculty: "Prof. Anjali Verma",
    conducted: 14,
    attended: 13,
    percentage: 92.8,
    syllabusCovered: 85,
  },
  {
    id: "sub_oslab",
    code: "CS303P",
    name: "Operating Systems Lab",
    type: "PRACTICAL",
    faculty: "Dr. Rajesh Kulkarni",
    conducted: 12,
    attended: 8,
    percentage: 66.6, // Below 75
    syllabusCovered: 80,
  },
];

export function SubjectAttendanceBreakdownGrid() {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-semibold">Course &amp; Subject-Wise Attendance Breakdown</h2>
          <p className="text-xs text-muted-foreground">Individual course minimum requirement: 75.0%</p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {MOCK_SUBJECT_ATTENDANCE.map((sub) => {
          const isDeficit = sub.percentage < 75;
          return (
            <div
              key={sub.id}
              className={`rounded-xl border bg-card p-5 shadow-sm space-y-4 transition hover:shadow-md ${
                isDeficit ? "border-destructive/40 bg-destructive/5" : ""
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-muted text-muted-foreground">
                    {sub.code} • {sub.type}
                  </span>
                  <h3 className="text-sm font-bold mt-1.5 line-clamp-1">{sub.name}</h3>
                  <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                    <User className="h-3.5 w-3.5" />
                    <span>{sub.faculty}</span>
                  </p>
                </div>
                <div className="text-right">
                  <span
                    className={`font-mono text-base font-black ${
                      isDeficit ? "text-destructive" : "text-green-600 dark:text-green-400"
                    }`}
                  >
                    {sub.percentage}%
                  </span>
                </div>
              </div>

              {/* Progress bar */}
              <div>
                <div className="flex justify-between text-[11px] text-muted-foreground mb-1">
                  <span>
                    Attended: <strong>{sub.attended}</strong> / {sub.conducted}
                  </span>
                  <span>{isDeficit ? "Deficit (<75%)" : "Safe & Eligible"}</span>
                </div>
                <div className="w-full h-2 rounded-full bg-muted overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${
                      isDeficit ? "bg-destructive" : "bg-green-500"
                    }`}
                    style={{ width: `${Math.min(sub.percentage, 100)}%` }}
                  />
                </div>
              </div>

              <div className="pt-2 border-t flex items-center justify-between text-[11px] text-muted-foreground">
                <span>Syllabus Covered: {sub.syllabusCovered}%</span>
                {isDeficit ? (
                  <span className="text-destructive font-semibold flex items-center gap-1">
                    <AlertTriangle className="h-3 w-3" /> Detained Risk
                  </span>
                ) : (
                  <span className="text-green-600 font-semibold flex items-center gap-1">
                    <CheckCircle2 className="h-3 w-3" /> Admit Cleared
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
