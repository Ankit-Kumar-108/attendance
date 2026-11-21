"use client";

import { useState } from "react";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { MOCK_STUDENTS } from "@/lib/mock-data";
import { Lock, Unlock, FileX, Printer, AlertTriangle, ShieldAlert, CheckCircle2, Send } from "lucide-react";
import { toast } from "sonner";

export default function HODDetentionListPage() {
  const [isTermLocked, setIsTermLocked] = useState(false);

  // Remaining detained students (<75% after all condonations)
  const detainedStudents = [
    {
      id: "std_3",
      name: "Amit Deshmukh",
      enrollmentNo: "EN2024COMP044",
      rollNo: "TE-03",
      cumulativeRate: 68.0,
      condonedRate: 73.3,
      parentContacted: "Yes (Phone on Nov 08)",
      cause: "Excessive unnotified absenteeism; medical leave insufficient to bridge threshold",
      status: "DETAINED",
    },
    {
      id: "std_7",
      name: "Rohan Nair",
      enrollmentNo: "EN2024COMP048",
      rollNo: "TE-07",
      cumulativeRate: 64.8,
      condonedRate: 68.1,
      parentContacted: "Yes (Registered Notice on Nov 05)",
      cause: "Absent from practical laboratory courses (>50% lab slots missed)",
      status: "DETAINED",
    },
  ];

  const handleToggleTermLock = () => {
    setIsTermLocked(!isTermLocked);
    if (!isTermLocked) {
      toast.error("Term Attendance Frozen & Locked! No further retroactive punches or corrections permitted.");
    } else {
      toast.info("Term Attendance Unlocked by HOD Authorization.");
    }
  };

  const handleDispatchToExamController = () => {
    toast.success("Official Departmental Detention Circular dispatched to University Controller of Examinations!");
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Official Term Detention &amp; Exam Debarment Circular"
        description="Statutory Order: Students failing to secure the minimum 75.0% institutional attendance threshold"
      >
        <div className="flex items-center gap-2">
          <Button
            variant={isTermLocked ? "destructive" : "outline"}
            size="sm"
            onClick={handleToggleTermLock}
          >
            {isTermLocked ? (
              <>
                <Lock className="mr-2 h-4 w-4" /> Attendance Database Locked
              </>
            ) : (
              <>
                <Unlock className="mr-2 h-4 w-4" /> Freeze &amp; Lock Term Attendance
              </>
            )}
          </Button>

          <Button size="sm" onClick={() => window.print()}>
            <Printer className="mr-2 h-4 w-4" /> Print University Notice
          </Button>

          <Button size="sm" variant="destructive" onClick={handleDispatchToExamController}>
            <Send className="mr-2 h-4 w-4" /> Dispatch to Exam Controller
          </Button>
        </div>
      </PageHeader>

      {/* Lock status banner */}
      {isTermLocked ? (
        <div className="rounded-xl border border-destructive/50 bg-destructive/10 p-4 flex items-center justify-between text-xs text-destructive">
          <div className="flex items-center gap-2 font-bold">
            <Lock className="h-4 w-4" />
            <span>ACADEMIC TERM ATTENDANCE LOCKED: Retroactive corrections and TG overrides are now frozen.</span>
          </div>
          <span className="font-mono text-[10px] uppercase font-bold">LOCKED_BY_HOD_DR_PATIL</span>
        </div>
      ) : (
        <div className="rounded-xl border border-amber-300 bg-amber-50 dark:bg-amber-950/20 dark:border-amber-800 p-4 text-xs text-amber-900 dark:text-amber-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0" />
            <span>Term is currently open for TG Condonations. Click &ldquo;Freeze &amp; Lock&rdquo; prior to printing official detention orders.</span>
          </div>
        </div>
      )}

      {/* Official Circular Preview Sheet */}
      <div className="rounded-2xl border-2 border-destructive/30 bg-card p-8 shadow-md max-w-4xl mx-auto space-y-6 print:border-none print:shadow-none print:p-0">
        <div className="text-center border-b pb-6 space-y-1">
          <div className="flex items-center justify-center gap-2 mb-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-destructive text-destructive-foreground font-black text-lg">
              AE
            </div>
            <span className="text-lg font-black tracking-wide">DEPARTMENT OF COMPUTER ENGINEERING</span>
          </div>
          <h2 className="text-base font-bold text-destructive">OFFICIAL STATUTORY DETENTION ORDER - TERM END 2026</h2>
          <p className="text-xs text-muted-foreground uppercase tracking-widest font-mono">
            REF NO: COMP/ATT-DET/2026/WINTER-042
          </p>
        </div>

        <p className="text-xs text-foreground leading-relaxed">
          In accordance with University Ordinance 119 and departmental attendance policies, the following students of the Third Year (TE Computer Engineering) are hereby <strong>DEBARRED</strong> from appearing in the Semester End Theory &amp; Practical Examinations due to attendance deficits below the mandatory 75% requirement after due scrutiny of all condonations:
        </p>

        {/* Detained Students Table */}
        <div className="rounded-xl border overflow-hidden">
          <table className="w-full text-left text-xs">
            <thead className="bg-muted/50 border-b font-semibold uppercase text-muted-foreground">
              <tr>
                <th className="p-3">Roll &amp; Enrollment No</th>
                <th className="p-3">Student Name</th>
                <th className="p-3 text-center">Raw Attendance</th>
                <th className="p-3 text-center">After Condonation</th>
                <th className="p-3">Parent Notification Log</th>
                <th className="p-3 text-center">Order Status</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {detainedStudents.map((s) => (
                <tr key={s.id} className="hover:bg-muted/20">
                  <td className="p-3 font-mono font-bold">
                    <div>{s.rollNo}</div>
                    <div className="text-[10px] text-muted-foreground">{s.enrollmentNo}</div>
                  </td>
                  <td className="p-3 font-bold text-foreground">{s.name}</td>
                  <td className="p-3 text-center font-mono font-bold text-destructive">{s.cumulativeRate}%</td>
                  <td className="p-3 text-center font-mono font-bold text-destructive">{s.condonedRate}%</td>
                  <td className="p-3 text-muted-foreground">{s.parentContacted}</td>
                  <td className="p-3 text-center">
                    <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-black bg-destructive text-destructive-foreground">
                      DETAINED
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Signatures & Seal */}
        <div className="pt-8 border-t flex flex-col sm:flex-row items-center justify-between gap-6 text-xs text-muted-foreground">
          <div>
            <p className="font-semibold text-foreground">Copy forwarded for information to:</p>
            <ol className="list-decimal list-inside text-[11px] mt-1 space-y-0.5">
              <li>Controller of Examinations (Exam Cell)</li>
              <li>Dean of Academics &amp; Principal</li>
              <li>Notice Board &amp; Parent Portal</li>
            </ol>
          </div>

          <div className="text-center">
            <div className="h-10 border-b border-dashed w-44 mb-1" />
            <p className="font-bold text-foreground">Dr. Suresh Patil</p>
            <p className="text-[10px]">Head, Department of Computer Engineering</p>
          </div>
        </div>
      </div>
    </div>
  );
}
