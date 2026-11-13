"use client";

import { useState } from "react";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Calendar, Filter, Download } from "lucide-react";
import Link from "next/link";

const RECENT_RECORDS = [
  { id: "att_1", date: "2026-11-13", day: "Friday", time: "09:12 AM", status: "PRESENT", method: "ESP32-S3 BLE Challenge", room: "Room 301", remarks: "Verified on Edge SQLite" },
  { id: "att_2", date: "2026-11-12", day: "Thursday", time: "09:08 AM", status: "PRESENT", method: "ESP32-S3 BLE Challenge", room: "Room 301", remarks: "Cloud Synced" },
  { id: "att_3", date: "2026-11-11", day: "Wednesday", time: "09:28 AM", status: "LATE", method: "ESP32-S3 BLE Challenge", room: "Room 301", remarks: "Marked late (>15 min)" },
  { id: "att_4", date: "2026-11-10", day: "Tuesday", time: "-", status: "ABSENT", method: "No punch recorded", room: "Room 301", remarks: "Daily cutoff passed" },
  { id: "att_5", date: "2026-11-09", day: "Monday", time: "09:01 AM", status: "PRESENT", method: "ESP32-S3 BLE Challenge", room: "Room 301", remarks: "Cloud Synced" },
  { id: "att_6", date: "2026-11-06", day: "Friday", time: "-", status: "APPROVED_LEAVE", method: "Duty Leave (Smart India Hackathon)", room: "-", remarks: "Excluded from denominator" },
  { id: "att_7", date: "2026-11-05", day: "Thursday", time: "-", status: "APPROVED_LEAVE", method: "Duty Leave (Smart India Hackathon)", room: "-", remarks: "Excluded from denominator" },
  { id: "att_8", date: "2026-11-04", day: "Wednesday", time: "08:55 AM", status: "PRESENT", method: "ESP32-S3 BLE Challenge", room: "Room 301", remarks: "Cloud Synced" },
];

export default function StudentAttendancePage() {
  const [filterStatus, setFilterStatus] = useState<string>("ALL");

  const filtered = filterStatus === "ALL"
    ? RECENT_RECORDS
    : RECENT_RECORDS.filter((r) => r.status === filterStatus);

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Attendance History"
        description="Daily hardware & edge verified attendance events (Single valid punch per working day policy)"
      >
        <div className="flex items-center gap-2">
          <Link href="/student/attendance/monthly">
            <Button variant="outline" size="sm">
              <Calendar className="mr-2 h-4 w-4" /> Monthly View
            </Button>
          </Link>
          <Button variant="outline" size="sm" onClick={() => alert("Downloading attendance report...")}>
            <Download className="mr-2 h-4 w-4" /> Export CSV
          </Button>
        </div>
      </PageHeader>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b pb-3">
        <Filter className="h-4 w-4 text-muted-foreground mr-1" />
        {["ALL", "PRESENT", "LATE", "ABSENT", "APPROVED_LEAVE"].map((status) => (
          <Button
            key={status}
            size="xs"
            variant={filterStatus === status ? "default" : "outline"}
            onClick={() => setFilterStatus(status)}
          >
            {status.replace("_", " ")}
          </Button>
        ))}
      </div>

      {/* Table */}
      <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b bg-muted/40 text-xs font-semibold uppercase text-muted-foreground">
              <tr>
                <th className="px-4 py-3">Date & Day</th>
                <th className="px-4 py-3">First Valid Punch</th>
                <th className="px-4 py-3">Verification Source</th>
                <th className="px-4 py-3">Classroom</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Edge / Sync Audit</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {filtered.map((record) => (
                <tr key={record.id} className="hover:bg-muted/30 transition">
                  <td className="px-4 py-3 font-medium">
                    <div>{record.date}</div>
                    <div className="text-xs text-muted-foreground">{record.day}</div>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground font-mono text-xs">{record.time}</td>
                  <td className="px-4 py-3 text-xs">{record.method}</td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">{record.room}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={record.status} />
                  </td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">{record.remarks}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

