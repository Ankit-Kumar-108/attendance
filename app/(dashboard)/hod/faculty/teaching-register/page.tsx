"use client";

import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Download, Sparkles } from "lucide-react";

export default function HODTeachingRegisterPage() {
  const sessions = [
    {
      id: "ts_1",
      date: "2026-11-13",
      scheduledSlot: "09:00 - 10:00 AM",
      subject: "Computer Networks (CS302)",
      year: "TE-A",
      scheduledFaculty: "Prof. Anjali Verma",
      actualFaculty: "Prof. Anjali Verma",
      actualDuration: "58 mins (09:02 - 10:00)",
      status: "COMPLETED",
      isLate: false,
      remarks: "Classroom QR scanned at entry and exit",
    },
    {
      id: "ts_2",
      date: "2026-11-13",
      scheduledSlot: "10:00 - 11:00 AM",
      subject: "Operating Systems (CS303)",
      year: "TE-A",
      scheduledFaculty: "Dr. Rajesh Kulkarni",
      actualFaculty: "Dr. Rajesh Kulkarni",
      actualDuration: "In Progress (Started 10:01 AM)",
      status: "IN_PROGRESS",
      isLate: false,
      remarks: "Live Session",
    },
    {
      id: "ts_3",
      date: "2026-11-12",
      scheduledSlot: "11:15 - 12:15 PM",
      subject: "Software Engineering (CS304)",
      year: "TE-A",
      scheduledFaculty: "Prof. Manish Shinde",
      actualFaculty: "Prof. Manish Shinde",
      actualDuration: "43 mins (11:32 - 12:15)",
      status: "LATE_START",
      isLate: true,
      remarks: "Late tag recorded (17 min start delay)",
    },
    {
      id: "ts_4",
      date: "2026-11-11",
      scheduledSlot: "02:00 - 03:00 PM",
      subject: "Machine Learning (CS306)",
      year: "TE-A",
      scheduledFaculty: "Prof. Deepa Iyer",
      actualFaculty: "Dr. Rajesh Kulkarni (Sub)",
      actualDuration: "60 mins (Auto-closed at 03:00)",
      status: "AUTO_CLOSED",
      isLate: false,
      remarks: "Authorized substitution. Auto-closed at scheduled end time",
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Department Teaching Register"
        description="Section 10.9: Comprehensive lecture tracking across scheduled vs. actual start, duration, auto-closures, and substitutions"
      >
        <Button variant="outline" size="sm" onClick={() => alert("Downloading Teaching Register Audit...")}>
          <Download className="mr-2 h-4 w-4" /> Download Official Register
        </Button>
      </PageHeader>

      <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b bg-muted/40 text-xs font-semibold uppercase text-muted-foreground">
              <tr>
                <th className="px-4 py-3">Date &amp; Scheduled Slot</th>
                <th className="px-4 py-3">Subject &amp; Year</th>
                <th className="px-4 py-3">Scheduled Faculty</th>
                <th className="px-4 py-3">Actual Faculty</th>
                <th className="px-4 py-3">Recorded Duration</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Audit Details</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {sessions.map((s) => (
                <tr key={s.id} className="hover:bg-muted/30 transition">
                  <td className="px-4 py-3 font-medium text-xs">
                    <div>{s.date}</div>
                    <div className="text-muted-foreground">{s.scheduledSlot}</div>
                  </td>
                  <td className="px-4 py-3 text-xs">
                    <div className="font-semibold">{s.subject}</div>
                    <div className="text-muted-foreground">{s.year}</div>
                  </td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">{s.scheduledFaculty}</td>
                  <td className="px-4 py-3 text-xs font-medium text-primary">{s.actualFaculty}</td>
                  <td className="px-4 py-3 text-xs font-mono">{s.actualDuration}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={s.status} />
                  </td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">{s.remarks}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

