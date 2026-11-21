"use client";

import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { MOCK_STUDENTS } from "@/lib/mock-data";
import { MOCK_SUBJECT_ATTENDANCE } from "@/components/student/subject-attendance-card";
import {
  GraduationCap,
  Printer,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  QrCode,
  FileCheck2,
  Download,
} from "lucide-react";

export default function StudentHallTicketPage() {
  const currentStudent = MOCK_STUDENTS[0]; // Rahul Sharma
  const isOverallEligible = currentStudent.attendancePercentage >= 75;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Semester End Examination (SEE) Hall Ticket"
        description="Official Examination Admit Card & Institutional Clearance Status"
      >
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={handlePrint}>
            <Printer className="mr-2 h-4 w-4" /> Print / Save as PDF
          </Button>
        </div>
      </PageHeader>

      {/* Clearance Checklist Summary */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border bg-card p-4 shadow-sm flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-500/10 text-green-600">
            <CheckCircle2 className="h-5 w-5" />
          </div>
          <div>
            <div className="text-xs text-muted-foreground">Department Attendance</div>
            <div className="text-sm font-bold text-green-600">{currentStudent.attendancePercentage}% (Cleared)</div>
          </div>
        </div>

        <div className="rounded-xl border bg-card p-4 shadow-sm flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-500/10 text-green-600">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <div className="text-xs text-muted-foreground">Teacher Guardian (TG)</div>
            <div className="text-sm font-bold text-foreground">Recommended</div>
          </div>
        </div>

        <div className="rounded-xl border bg-card p-4 shadow-sm flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-500/10 text-green-600">
            <FileCheck2 className="h-5 w-5" />
          </div>
          <div>
            <div className="text-xs text-muted-foreground">HOD Sign-Off</div>
            <div className="text-sm font-bold text-foreground">Approved &amp; Locked</div>
          </div>
        </div>

        <div className="rounded-xl border bg-card p-4 shadow-sm flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <GraduationCap className="h-5 w-5" />
          </div>
          <div>
            <div className="text-xs text-muted-foreground">Admit Status</div>
            <div className="text-sm font-bold text-primary">PROVISIONALLY ISSUED</div>
          </div>
        </div>
      </div>

      {/* Official Printable Hall Ticket Sheet */}
      <div className="rounded-2xl border-2 border-primary/20 bg-card p-8 shadow-md max-w-4xl mx-auto space-y-6 print:border-none print:shadow-none print:p-0">
        {/* Header with College Watermark styling */}
        <div className="text-center border-b pb-6 space-y-1">
          <div className="flex items-center justify-center gap-2 mb-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground font-black text-lg">
              AE
            </div>
            <span className="text-lg font-black tracking-wide">DEPARTMENT OF COMPUTER ENGINEERING</span>
          </div>
          <h2 className="text-base font-bold text-foreground">SEMESTER END EXAMINATION - WINTER 2026</h2>
          <p className="text-xs text-muted-foreground uppercase tracking-widest">
            OFFICIAL ADMIT CARD &amp; ATTENDANCE CLEARANCE CERTIFICATE
          </p>
        </div>

        {/* Student Meta Details */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 rounded-xl bg-muted/30 text-xs">
          <div>
            <span className="text-muted-foreground block">Student Name:</span>
            <span className="font-bold text-foreground text-sm">{currentStudent.name}</span>
          </div>
          <div>
            <span className="text-muted-foreground block">Enrollment No:</span>
            <span className="font-mono font-bold text-foreground">{currentStudent.enrollmentNo}</span>
          </div>
          <div>
            <span className="text-muted-foreground block">Roll Number:</span>
            <span className="font-mono font-bold text-foreground">{currentStudent.rollNo}</span>
          </div>
          <div>
            <span className="text-muted-foreground block">Academic Year:</span>
            <span className="font-bold text-foreground">TE Computer (2024-25)</span>
          </div>
        </div>

        {/* Subject-Wise Clearance Table */}
        <div className="rounded-xl border overflow-hidden">
          <table className="w-full text-left text-xs">
            <thead className="bg-muted/50 border-b font-semibold uppercase text-muted-foreground">
              <tr>
                <th className="p-3">Course Code</th>
                <th className="p-3">Course Title</th>
                <th className="p-3">Type</th>
                <th className="p-3 text-center">Attendance %</th>
                <th className="p-3 text-center">Clearance Status</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {MOCK_SUBJECT_ATTENDANCE.map((sub) => {
                const isCleared = sub.percentage >= 70;
                return (
                  <tr key={sub.id} className="hover:bg-muted/20">
                    <td className="p-3 font-mono font-bold">{sub.code}</td>
                    <td className="p-3 font-semibold">{sub.name}</td>
                    <td className="p-3 text-muted-foreground">{sub.type}</td>
                    <td className="p-3 text-center font-mono font-bold">{sub.percentage}%</td>
                    <td className="p-3 text-center">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold ${
                          isCleared ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
                        }`}
                      >
                        {isCleared ? "ELIGIBLE" : "CONDONED (TG REC)"}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Signatures & Security Seal */}
        <div className="pt-8 border-t flex flex-col sm:flex-row items-center justify-between gap-6 text-xs text-muted-foreground">
          <div className="flex items-center gap-3">
            <div className="p-2 border rounded-xl bg-white shadow-sm">
              <QrCode className="h-14 w-14 text-slate-800" />
            </div>
            <div>
              <p className="font-mono font-bold text-foreground">CRYPTO-SIGN-VERIFIED</p>
              <p className="text-[10px]">Nonce: {Date.now().toString(16).toUpperCase()}</p>
              <p className="text-[10px]">Tamper-Proof University Seal</p>
            </div>
          </div>

          <div className="flex gap-12 text-center">
            <div>
              <div className="h-10 border-b border-dashed w-32 mb-1" />
              <p className="font-semibold text-foreground">Dr. Rajesh Kulkarni</p>
              <p className="text-[10px]">Teacher Guardian (TG)</p>
            </div>

            <div>
              <div className="h-10 border-b border-dashed w-32 mb-1" />
              <p className="font-semibold text-foreground">Dr. Suresh Patil</p>
              <p className="text-[10px]">Head of Department (HOD)</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
