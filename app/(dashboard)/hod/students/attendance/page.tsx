"use client";

import { useState } from "react";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { MOCK_STUDENTS } from "@/lib/mock-data";
import { Download, Users, AlertTriangle, Filter } from "lucide-react";

export default function HODStudentsAttendancePage() {
  const [selectedCohort, setSelectedCohort] = useState("ALL");

  const cohorts = [
    { name: "First Year (FE)", registered: 74, presentToday: 68, rate: "91.8%" },
    { name: "Second Year (SE)", registered: 76, presentToday: 65, rate: "85.5%" },
    { name: "Third Year (TE)", registered: 75, presentToday: 66, rate: "88.0%" },
    { name: "Final Year (BE)", registered: 75, presentToday: 67, rate: "89.3%" },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Department-Wide Student Attendance"
        description="Comprehensive attendance oversight across all 300 engineering students in FE, SE, TE, and BE cohorts"
      >
        <Button variant="outline" size="sm" onClick={() => alert("Exporting Department Master Attendance...")}>
          <Download className="mr-2 h-4 w-4" /> Export Department Report
        </Button>
      </PageHeader>

      {/* Cohort Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cohorts.map((c) => (
          <div key={c.name} className="rounded-xl border bg-card p-5 shadow-sm space-y-2">
            <div className="text-xs font-semibold text-muted-foreground uppercase">{c.name}</div>
            <div className="text-2xl font-bold font-mono text-primary">{c.rate}</div>
            <div className="text-xs text-muted-foreground flex justify-between">
              <span>{c.presentToday} Present Today</span>
              <span>{c.registered} Registered</span>
            </div>
          </div>
        ))}
      </div>

      {/* Detailed Table */}
      <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
        <div className="p-4 border-b flex items-center justify-between">
          <h2 className="text-sm font-semibold">Student Attendance Registry Sample</h2>
          <div className="text-xs text-muted-foreground">Showing Third Year (TE-A) Cohort</div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b bg-muted/40 text-xs font-semibold uppercase text-muted-foreground">
              <tr>
                <th className="px-4 py-3">Roll &amp; Name</th>
                <th className="px-4 py-3">Enrollment No</th>
                <th className="px-4 py-3">Cohort</th>
                <th className="px-4 py-3">Cumulative Rate</th>
                <th className="px-4 py-3">Exam Eligibility</th>
                <th className="px-4 py-3">Today Status</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {MOCK_STUDENTS.map((s) => {
                const isDeficit = s.attendancePercentage < 75;
                return (
                  <tr key={s.id} className="hover:bg-muted/30 transition">
                    <td className="px-4 py-3 font-medium text-xs">
                      <div>{s.name}</div>
                      <div className="text-muted-foreground">Roll: {s.rollNo}</div>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs">{s.enrollmentNo}</td>
                    <td className="px-4 py-3 text-xs">{s.academicYear} - {s.batch}</td>
                    <td className="px-4 py-3 font-bold font-mono text-xs">
                      <span className={isDeficit ? "text-destructive" : "text-green-600"}>
                        {s.attendancePercentage}%
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs">
                      {isDeficit ? (
                        <span className="rounded bg-destructive/10 text-destructive px-2 py-0.5 font-bold text-[10px]">
                          DEFICIT (&lt;75%)
                        </span>
                      ) : (
                        <span className="rounded bg-green-100 text-green-800 dark:bg-green-950/40 dark:text-green-300 px-2 py-0.5 font-bold text-[10px]">
                          ELIGIBLE
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={s.status} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

