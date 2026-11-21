"use client";

import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Calendar, Download } from "lucide-react";
import { toast } from "sonner";

export default function ParentAttendanceHistoryPage() {
  const records = [
    { date: "2026-11-13", day: "Friday", time: "09:12 AM", status: "PRESENT", subject: "Computer Networks", room: "Classroom 301" },
    { date: "2026-11-12", day: "Thursday", time: "09:08 AM", status: "PRESENT", subject: "Operating Systems", room: "Classroom 301" },
    { date: "2026-11-11", day: "Wednesday", time: "09:28 AM", status: "LATE", subject: "Software Engineering", room: "Classroom 301" },
    { date: "2026-11-10", day: "Tuesday", time: "-", status: "ABSENT", subject: "Full Day Absence", room: "-" },
    { date: "2026-11-09", day: "Monday", time: "09:01 AM", status: "PRESENT", subject: "Machine Learning", room: "Classroom 301" },
    { date: "2026-11-06", day: "Friday", time: "-", status: "APPROVED_LEAVE", subject: "Duty Leave (Smart India Hackathon)", room: "-" },
    { date: "2026-11-05", day: "Thursday", time: "-", status: "APPROVED_LEAVE", subject: "Duty Leave (Smart India Hackathon)", room: "-" },
    { date: "2026-11-04", day: "Wednesday", time: "08:55 AM", status: "PRESENT", subject: "Database Lab", room: "Lab 3" },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Ward's Attendance History"
        description="Comprehensive log of all arrival times, verified punches, and approved duty exemptions"
      >
        <Button variant="outline" size="sm" onClick={() => toast.success("Attendance ledger exported for parent records!")}>
          <Download className="mr-2 h-4 w-4" /> Download Official Statement
        </Button>
      </PageHeader>

      <div className="rounded-2xl border bg-card shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-muted/40 border-b font-semibold uppercase text-muted-foreground">
              <tr>
                <th className="p-3">Date &amp; Day</th>
                <th className="p-3">First Punch Time</th>
                <th className="p-3">Subject / Activity</th>
                <th className="p-3">Room</th>
                <th className="p-3 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {records.map((r, i) => (
                <tr key={i} className="hover:bg-muted/20">
                  <td className="p-3 font-semibold text-foreground">
                    <div>{r.date}</div>
                    <div className="text-[10px] text-muted-foreground">{r.day}</div>
                  </td>
                  <td className="p-3 font-mono text-muted-foreground">{r.time}</td>
                  <td className="p-3">{r.subject}</td>
                  <td className="p-3 text-muted-foreground font-mono">{r.room}</td>
                  <td className="p-3 text-center">
                    <StatusBadge status={r.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
