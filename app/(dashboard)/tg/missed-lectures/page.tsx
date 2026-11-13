"use client";

import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { AlertTriangle, Clock } from "lucide-react";
import { toast } from "sonner";

export default function TGMissedLecturesPage() {
  const missedSessions = [
    {
      id: "ms_1",
      date: "2026-11-10",
      time: "02:00 PM - 03:00 PM",
      subject: "Machine Learning (CS306)",
      scheduledFaculty: "Prof. Deepa Iyer",
      room: "CR-301",
      reason: "Faculty on unplanned absence without substitute assignment",
      status: "MISSED",
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Missed Lecture Alerts"
        description="Section 10.6 Auto-Detection: Scheduled lectures where neither assigned faculty nor substitute scanned within the class window"
      />

      <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b bg-muted/40 text-xs font-semibold uppercase text-muted-foreground">
              <tr>
                <th className="px-4 py-3">Date &amp; Time</th>
                <th className="px-4 py-3">Subject</th>
                <th className="px-4 py-3">Scheduled Faculty</th>
                <th className="px-4 py-3">Classroom</th>
                <th className="px-4 py-3">System Diagnostic</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {missedSessions.map((session) => (
                <tr key={session.id} className="hover:bg-muted/30 transition">
                  <td className="px-4 py-3 font-medium text-xs">
                    <div>{session.date}</div>
                    <div className="text-muted-foreground">{session.time}</div>
                  </td>
                  <td className="px-4 py-3 font-semibold text-xs">{session.subject}</td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">{session.scheduledFaculty}</td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">{session.room}</td>
                  <td className="px-4 py-3 text-xs text-destructive">{session.reason}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={session.status} />
                  </td>
                  <td className="px-4 py-3">
                    <Button
                      size="xs"
                      variant="outline"
                      onClick={() => toast.info("Compensatory lecture request forwarded")}
                    >
                      Schedule Makeup Class
                    </Button>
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

