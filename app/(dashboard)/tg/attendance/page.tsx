"use client";

import { useState } from "react";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { MOCK_STUDENTS } from "@/lib/mock-data";
import { Save, CheckCircle2, XCircle, Clock, Calendar, Sparkles } from "lucide-react";
import { toast } from "sonner";

export default function TGAttendanceManagementPage() {
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split("T")[0]);
  const [selectedYear, setSelectedYear] = useState("TE-A");

  // Editable attendance state for the students
  const [attendanceMap, setAttendanceMap] = useState<Record<string, string>>({
    std_1: "PRESENT",
    std_2: "LATE",
    std_3: "ABSENT",
    std_4: "PRESENT",
    std_5: "APPROVED_LEAVE",
    std_6: "PRESENT",
    std_7: "ABSENT",
    std_8: "PRESENT",
  });

  const handleStatusChange = (studentId: string, status: string) => {
    setAttendanceMap((prev) => ({ ...prev, [studentId]: status }));
  };

  const handleMarkAll = (status: string) => {
    const updated: Record<string, string> = {};
    MOCK_STUDENTS.forEach((s) => {
      updated[s.id] = status;
    });
    setAttendanceMap(updated);
    toast.info(`Marked all students as ${status}. Click 'Save Attendance Records' to persist.`);
  };

  const handleSave = () => {
    toast.success(`Successfully saved attendance for ${selectedYear} on ${selectedDate}!`);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Cohort Attendance Register"
        description="Daily attendance verification & manual bulk marking interface for Web MVP"
      >
        <Button onClick={handleSave}>
          <Save className="mr-2 h-4 w-4" /> Save Attendance Records
        </Button>
      </PageHeader>

      {/* Control Toolbar */}
      <div className="rounded-xl border bg-card p-4 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div>
            <label className="block text-[11px] font-semibold text-muted-foreground uppercase mb-1">Date</label>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="rounded-lg border bg-background px-3 py-1.5 text-xs font-medium"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-muted-foreground uppercase mb-1">Cohort Batch</label>
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
              className="rounded-lg border bg-background px-3 py-1.5 text-xs font-medium"
            >
              <option value="TE-A">Third Year (TE) - Division A</option>
              <option value="TE-B">Third Year (TE) - Division B</option>
            </select>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground mr-1">Quick Action:</span>
          <Button size="xs" variant="outline" onClick={() => handleMarkAll("PRESENT")}>
            Mark All Present
          </Button>
          <Button size="xs" variant="outline" onClick={() => handleMarkAll("ABSENT")}>
            Mark All Absent
          </Button>
        </div>
      </div>

      {/* Interactive Bulk Attendance Table */}
      <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b bg-muted/40 text-xs font-semibold uppercase text-muted-foreground">
              <tr>
                <th className="px-4 py-3">Roll &amp; Student</th>
                <th className="px-4 py-3">Enrollment No</th>
                <th className="px-4 py-3">Current Status</th>
                <th className="px-4 py-3">Mark Status (Web MVP Manual Fallback)</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {MOCK_STUDENTS.map((student) => {
                const currentStatus = attendanceMap[student.id] || "ABSENT";
                return (
                  <tr key={student.id} className="hover:bg-muted/30 transition">
                    <td className="px-4 py-3 font-medium">
                      <div>{student.name}</div>
                      <div className="text-xs text-muted-foreground">Roll: {student.rollNo}</div>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs">{student.enrollmentNo}</td>
                    <td className="px-4 py-3">
                      <StatusBadge status={currentStatus} />
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5">
                        <Button
                          size="xs"
                          variant={currentStatus === "PRESENT" ? "default" : "outline"}
                          className={currentStatus === "PRESENT" ? "bg-green-600 hover:bg-green-700" : ""}
                          onClick={() => handleStatusChange(student.id, "PRESENT")}
                        >
                          <CheckCircle2 className="mr-1 h-3.5 w-3.5" /> Present
                        </Button>
                        <Button
                          size="xs"
                          variant={currentStatus === "LATE" ? "default" : "outline"}
                          className={currentStatus === "LATE" ? "bg-yellow-600 hover:bg-yellow-700" : ""}
                          onClick={() => handleStatusChange(student.id, "LATE")}
                        >
                          <Clock className="mr-1 h-3.5 w-3.5" /> Late
                        </Button>
                        <Button
                          size="xs"
                          variant={currentStatus === "ABSENT" ? "default" : "outline"}
                          className={currentStatus === "ABSENT" ? "bg-red-600 hover:bg-red-700" : ""}
                          onClick={() => handleStatusChange(student.id, "ABSENT")}
                        >
                          <XCircle className="mr-1 h-3.5 w-3.5" /> Absent
                        </Button>
                        <Button
                          size="xs"
                          variant={currentStatus === "APPROVED_LEAVE" ? "default" : "outline"}
                          className={currentStatus === "APPROVED_LEAVE" ? "bg-blue-600 hover:bg-blue-700" : ""}
                          onClick={() => handleStatusChange(student.id, "APPROVED_LEAVE")}
                        >
                          Leave
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="rounded-xl border border-primary/20 bg-primary/5 p-4 text-xs text-muted-foreground flex items-center gap-3">
        <Sparkles className="h-5 w-5 text-primary shrink-0" />
        <p>
          <strong>Hardware Integration Ready:</strong> When ESP32-S3 BLE node and Lab PC Edge Daemon are activated, this manual interface remains intact as an administrative fallback. Automatic hardware transactions feed seamlessly into the identical database tables.
        </p>
      </div>
    </div>
  );
}

