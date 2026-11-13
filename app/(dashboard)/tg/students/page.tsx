"use client";

import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { MOCK_STUDENTS } from "@/lib/mock-data";
import { Eye, Mail, Phone, AlertTriangle } from "lucide-react";
import Link from "next/link";

export default function TGStudentsPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Assigned Students Roster"
        description="Teacher Guardian Ward: Third Year (TE - Division A) • Total: 8 Registered Students"
      />

      <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b bg-muted/40 text-xs font-semibold uppercase text-muted-foreground">
              <tr>
                <th className="px-4 py-3">Roll &amp; Name</th>
                <th className="px-4 py-3">Enrollment No</th>
                <th className="px-4 py-3">Cumulative Attendance</th>
                <th className="px-4 py-3">Today&apos;s Status</th>
                <th className="px-4 py-3">Last Active Edge Event</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {MOCK_STUDENTS.map((student) => {
                const isDeficit = student.attendancePercentage < 75;
                return (
                  <tr key={student.id} className="hover:bg-muted/30 transition">
                    <td className="px-4 py-3 font-medium">
                      <div>{student.name}</div>
                      <div className="text-xs text-muted-foreground">Roll No: {student.rollNo}</div>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs">{student.enrollmentNo}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <span className={`font-bold font-mono text-xs ${
                          isDeficit ? "text-destructive" : "text-green-600"
                        }`}>
                          {student.attendancePercentage}%
                        </span>
                        {isDeficit && (
                          <span className="flex items-center gap-0.5 text-[10px] bg-destructive/10 text-destructive px-1.5 py-0.5 rounded font-medium">
                            <AlertTriangle className="h-3 w-3" /> Deficit
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={student.status} />
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">{student.lastSeen}</td>
                    <td className="px-4 py-3">
                      <Link href={`/tg/attendance/${student.id}`}>
                        <Button variant="ghost" size="xs">
                          <Eye className="mr-1 h-3.5 w-3.5" /> Full Record
                        </Button>
                      </Link>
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

