"use client";
import { useEffect, useState } from "react";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import {
  Save,
  CheckCircle2,
  XCircle,
  Clock,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import { TableSkeleton } from "@/components/shared/loading-skeleton";
import { EmptyState } from "@/components/shared/empty-state";
import { UserAvatar } from "@/components/shared/user-avatar";

interface Attendance {
  id: string;
  enrollmentNo: string;
  rollNo: string | null;
  name: string;
  avatarUrl: string | null;
  batch: { id: string; name: string };
  academicYearId: string;
  status: string;
  remarks: string;
  isMarked: boolean;
}

export default function TGAttendanceManagementPage() {
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split("T")[0],
  );
  const [isLoading, setIsLoading] = useState(true);
  const [data, setData] = useState<Attendance[] | []>([]);
  const [attendanceMap, setAttendanceMap] = useState<Record<string, string>>(
    {},
  );

  useEffect(() => {
    const fetchAttendance = async () => {
      try {
        setIsLoading(true);
        const res = await fetch(`/api/tg/attendance?date=${selectedDate}`);
        if (!res.ok) {
          toast.error("Fetch Failed");
          return;
        }
        const result = (await res.json()) as { data: Attendance[] };
        setData(result.data ?? []);
        const nextMap: Record<string, string> = {};
        (result.data ?? []).forEach((d) => {
          nextMap[d.id] = d.status;
        });
        setAttendanceMap(nextMap);
      } catch (error) {
        toast.error("Failed to load attendance data!");
        console.error("Fetch Failed", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchAttendance();
  }, [selectedDate]);

  const handleStatusChange = (studentId: string, status: string) => {
    setAttendanceMap((prev) => ({ ...prev, [studentId]: status }));
  };

  const handleMarkAll = (status: string) => {
    const updated: Record<string, string> = {};
    data.forEach((s) => {
      updated[s.id] = s.status === "APPROVED_LEAVE" ? "APPROVED_LEAVE" : status;
    });
    setAttendanceMap(updated);
    toast.info(
      `Marked all students as ${status}. Click 'Save Attendance Records' to persist.`,
    );
  };

  const records = data
    .map((s) => ({
      studentProfileId: s.id,
      status: attendanceMap[s.id] ?? s.status,
      remarks: s.remarks || undefined,
    }))
    .filter(
      (
        r,
      ): r is {
        studentProfileId: string;
        status: "ABSENT" | "PRESENT" | "LATE";
        remarks: string | undefined;
      } =>
        r.status === "PRESENT" || r.status === "LATE" || r.status === "ABSENT",
    );

  const academicYearId = data[0]?.academicYearId;

  const handleSave = async () => {
    try {
      if (!academicYearId || records.length === 0) {
        toast.error("No attendance data found for the selected date.");
        return;
      }
      const res = await fetch(`/api/tg/attendance`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          date: selectedDate,
          academicYearId,
          records,
        }),
      });
      if (!res.ok) {
        toast.error("Failed to save attendance data!");
        return;
      }
      toast.success("Successfully saved attendance!");
    } catch (error) {
      console.error("Save Failed", error);
      toast.error("Failed to save attendance data!");
    }
  };

  const batchName = [...new Set(data.map((d) => d.batch.name))]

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
            <label className="block text-[11px] font-semibold text-muted-foreground uppercase mb-1">
              Date
            </label>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="rounded-lg border bg-background px-3 py-1.5 text-xs font-medium"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-muted-foreground uppercase mb-1">
              Assigned Class
            </label>
            <div className="rounded-lg border bg-background px-3 py-1.5 text-xs font-medium">
              {batchName.join(", ") || "--"}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground mr-1">
            Quick Action:
          </span>
          <Button
            size="xs"
            variant="outline"
            onClick={() => handleMarkAll("PRESENT")}
          >
            Mark All Present
          </Button>
          <Button
            size="xs"
            variant="outline"
            onClick={() => handleMarkAll("ABSENT")}
          >
            Mark All Absent
          </Button>
        </div>
      </div>

      {/* Interactive Bulk Attendance Table */}
      <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          {isLoading ? (
            <TableSkeleton rows={7} columns={4} />
          ) : data.length === 0 ? (
            <EmptyState
              title="No Attendance Data"
              description="No attendance data found for the selected date."
            />
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="border-b bg-muted/40 text-xs font-semibold uppercase text-muted-foreground">
                <tr>

                  <th className="px-4 py-3">Profile</th>
                  <th className="px-4 py-3">Roll &amp; Student</th>
                  <th className="px-4 py-3">Enrollment No</th>
                  <th className="px-4 py-3">Current Status</th>
                  <th className="px-4 py-3">
                    Mark Status (Web MVP Manual Fallback)
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {data.map((student) => {
                  const currentStatus =
                    attendanceMap[student.id] ?? student.status ?? "ABSENT";
                  return (
                    <tr
                      key={student.id}
                      className="hover:bg-muted/30 transition"
                    >
                      <td className="px-4 py-3 font-medium">
                      <UserAvatar
                        avatarUrl={student.avatarUrl}
                        name={student.name}
                      />
                      </td>
                      <td className="px-4 py-3 font-medium">
                        <div>{student.name}</div>
                        <div className="text-xs text-muted-foreground">
                          Roll: {student.rollNo}
                        </div>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs">
                        {student.enrollmentNo}
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={currentStatus} />
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1.5">
                          <Button
                            size="xs"
                            disabled={student.status === "APPROVED_LEAVE"}
                            variant={
                              currentStatus === "PRESENT"
                                ? "default"
                                : "outline"
                            }
                            className={
                              currentStatus === "PRESENT"
                                ? "bg-green-600 hover:bg-green-700"
                                : ""
                            }
                            onClick={() =>
                              handleStatusChange(student.id, "PRESENT")
                            }
                          >
                            <CheckCircle2 className="mr-1 h-3.5 w-3.5" />{" "}
                            Present
                          </Button>
                          <Button
                            size="xs"
                            disabled={student.status === "APPROVED_LEAVE"}
                            variant={
                              currentStatus === "LATE" ? "default" : "outline"
                            }
                            className={
                              currentStatus === "LATE"
                                ? "bg-yellow-600 hover:bg-yellow-700"
                                : ""
                            }
                            onClick={() =>
                              handleStatusChange(student.id, "LATE")
                            }
                          >
                            <Clock className="mr-1 h-3.5 w-3.5" /> Late
                          </Button>
                          <Button
                            size="xs"
                            disabled={student.status === "APPROVED_LEAVE"}
                            variant={
                              currentStatus === "ABSENT" ? "default" : "outline"
                            }
                            className={
                              currentStatus === "ABSENT"
                                ? "bg-red-600 hover:bg-red-700"
                                : ""
                            }
                            onClick={() =>
                              handleStatusChange(student.id, "ABSENT")
                            }
                          >
                            <XCircle className="mr-1 h-3.5 w-3.5" /> Absent
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>

      <div className="rounded-xl border border-primary/20 bg-primary/5 p-4 text-xs text-muted-foreground flex items-center gap-3">
        <Sparkles className="h-5 w-5 text-primary shrink-0" />
        <p>
          <strong>Hardware Integration Ready:</strong> When ESP32-S3 BLE node
          and Lab PC Edge Daemon are activated, this manual interface remains
          intact as an administrative fallback. Automatic hardware transactions
          feed seamlessly into the identical database tables.
        </p>
      </div>
    </div>
  );
}
