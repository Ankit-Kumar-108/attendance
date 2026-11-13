"use client";

import { useState } from "react";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { MOCK_FACULTY } from "@/lib/mock-data";
import { Download, Calendar, Filter } from "lucide-react";

export default function HODFacultyAttendancePage() {
  const [selectedDate, setSelectedDate] = useState("2026-11-13");

  return (
    <div className="space-y-6">
      <PageHeader
        title="Faculty Daily Presence Register"
        description="Section 9: Recorded via Faculty Room Entrance Static QR Code. Restrictive access: Only HOD &amp; Super Admin view."
      >
        <Button variant="outline" size="sm" onClick={() => alert("Exporting Faculty Attendance Sheet...")}>
          <Download className="mr-2 h-4 w-4" /> Export Register
        </Button>
      </PageHeader>

      <div className="rounded-xl border bg-card p-4 shadow-sm flex items-center justify-between">
        <div className="flex items-center gap-3">
          <label className="text-xs font-semibold text-muted-foreground uppercase">Date</label>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="rounded-lg border bg-background px-3 py-1.5 text-xs font-medium"
          />
        </div>
        <div className="text-xs text-muted-foreground">
          Auto-close policy: Unscanned exits automatically close at 05:00 PM.
        </div>
      </div>

      <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b bg-muted/40 text-xs font-semibold uppercase text-muted-foreground">
              <tr>
                <th className="px-4 py-3">Faculty Name</th>
                <th className="px-4 py-3">Employee ID</th>
                <th className="px-4 py-3">Check-In Scan</th>
                <th className="px-4 py-3">Departure / Exit Scan</th>
                <th className="px-4 py-3">Late Arrival Tag</th>
                <th className="px-4 py-3">Presence Status</th>
                <th className="px-4 py-3">Audit Details</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {MOCK_FACULTY.map((f) => (
                <tr key={f.id} className="hover:bg-muted/30 transition">
                  <td className="px-4 py-3 font-semibold text-xs">{f.name}</td>
                  <td className="px-4 py-3 font-mono text-xs">{f.employeeId}</td>
                  <td className="px-4 py-3 font-mono text-xs text-muted-foreground">{f.checkIn}</td>
                  <td className="px-4 py-3 font-mono text-xs text-muted-foreground">{f.checkOut}</td>
                  <td className="px-4 py-3 text-xs">
                    {f.todayPresence === "LATE" ? (
                      <span className="rounded bg-yellow-100 text-yellow-800 px-1.5 py-0.5 text-[10px] font-bold">
                        Late (&gt;09:15 AM)
                      </span>
                    ) : (
                      <span className="text-muted-foreground font-mono">-</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={f.todayPresence} />
                  </td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">
                    Faculty Room QR Verified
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

