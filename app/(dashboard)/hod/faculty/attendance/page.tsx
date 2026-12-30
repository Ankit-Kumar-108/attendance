"use client";

import { useEffect, useState } from "react";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { UserAvatar } from "@/components/shared/user-avatar";
import { TableSkeleton } from "@/components/shared/loading-skeleton";
import { EmptyState } from "@/components/shared/empty-state";
import { Download, Users } from "lucide-react";
import { toast } from "sonner";

interface FacultyAttendanceProps {
  id: string;
  name: string;
  avatarUrl: string | null;
  role: string;
  employeeId: string;
  designation: string;
  status: string;
  entryTime: string | null;
  exitTime: string | null;
  isLate: boolean;
  isHalfDay: boolean;
  remarks: string | null;
  isMarked: boolean;
}

function formatScanTime(value: string | null): string {
  if (!value) return "—";
  return new Date(value).toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

export default function HODFacultyAttendancePage() {
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split("T")[0],
  );
  const [isLoading, setIsLoading] = useState(true);
  const [facultyData, setFacultyData] = useState<FacultyAttendanceProps[]>([]);

  useEffect(() => {
    const loadDash = async () => {
      try {
        setIsLoading(true);
        const res = await fetch(
          `/api/hod/faculty/attendance?date=${selectedDate}`,
        );
        if (!res.ok) {
          toast.error("Failed to fetch faculty attendance");
          return;
        }
        const result = (await res.json()) as {
          data: FacultyAttendanceProps[];
        };
        setFacultyData(result.data ?? []);
      } catch {
        toast.error("Failed to fetch faculty attendance");
      } finally {
        setIsLoading(false);
      }
    };
    loadDash();
  }, [selectedDate]);

  const handleExportCsv = () => {
    if (facultyData.length === 0) {
      toast.error("No faculty attendance records to export");
      return;
    }
    const header = [
      "Name",
      "Role",
      "Designation",
      "Employee ID",
      "Check-In",
      "Check-Out",
      "Late",
      "Half-Day",
      "Status",
      "Remarks",
    ];
    const rows = facultyData.map((f) => [
      `"${f.name.replaceAll('"', '""')}"`,
      f.role,
      `"${(f.designation || "").replaceAll('"', '""')}"`,
      f.employeeId,
      formatScanTime(f.entryTime),
      formatScanTime(f.exitTime),
      f.isLate ? "Yes" : "No",
      f.isHalfDay ? "Yes" : "No",
      f.status,
      `"${(f.remarks || (f.isMarked ? "Recorded" : "Not marked")).replaceAll('"', '""')}"`,
    ]);
    const csv = [header.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `faculty-attendance-${selectedDate}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Faculty attendance exported");
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Faculty Daily Presence Register"
        description="Daily faculty attendance overview • Restricted to HOD"
      >
        <Button
          variant="outline"
          size="sm"
          onClick={handleExportCsv}
          disabled={facultyData.length === 0}
        >
          <Download className="mr-2 h-4 w-4" /> Export CSV
        </Button>
      </PageHeader>

      <div className="rounded-xl border bg-card p-4 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <label
            htmlFor="hod-faculty-date"
            className="text-xs font-semibold text-muted-foreground uppercase"
          >
            Date
          </label>
          <input
            id="hod-faculty-date"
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
        {isLoading ? (
          <div className="p-4">
            <TableSkeleton rows={5} columns={7} />
          </div>
        ) : facultyData.length === 0 ? (
          <EmptyState
            title="No Faculty Data Available"
            description="No faculty records found for the selected date."
            icon={<Users className="h-8 w-8" />}
          />
        ) : (
          <div className="overflow-x-auto">
            {/* Mobile Cards */}
            <div className="divide-y md:hidden">
              {facultyData.map((f) => (
                <div key={f.id} className="p-4 space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <UserAvatar
                        avatarUrl={f.avatarUrl}
                        name={f.name}
                        size="md"
                      />
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-semibold text-sm truncate">
                            {f.name}
                          </span>
                          <span className="rounded bg-primary/10 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-primary">
                            {f.role}
                          </span>
                        </div>
                        <div className="text-[11px] text-muted-foreground truncate">
                          {f.designation} • {f.employeeId}
                        </div>
                      </div>
                    </div>
                    <StatusBadge status={f.status} />
                  </div>

                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground font-mono">
                    <span>In: {formatScanTime(f.entryTime)}</span>
                    <span>Out: {formatScanTime(f.exitTime)}</span>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 text-xs">
                    {f.isLate && (
                      <span className="rounded bg-yellow-100 text-yellow-800 dark:bg-yellow-950/40 dark:text-yellow-300 px-1.5 py-0.5 text-[10px] font-bold">
                        Late
                      </span>
                    )}
                    {f.isHalfDay && (
                      <span className="rounded bg-orange-100 text-orange-800 dark:bg-orange-950/40 dark:text-orange-300 px-1.5 py-0.5 text-[10px] font-bold">
                        Half-Day
                      </span>
                    )}
                    <span className="text-muted-foreground">
                      {f.remarks || (f.isMarked ? "Recorded" : "Not marked")}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Table */}
            <table className="hidden md:table w-full text-left text-sm">
              <thead className="border-b bg-muted/40 text-xs font-semibold uppercase text-muted-foreground">
                <tr>
                  <th className="px-4 py-3">Faculty</th>
                  <th className="px-4 py-3">Employee ID</th>
                  <th className="px-4 py-3">Check-In Scan</th>
                  <th className="px-4 py-3">Departure / Exit Scan</th>
                  <th className="px-4 py-3">Tags</th>
                  <th className="px-4 py-3">Presence Status</th>
                  <th className="px-4 py-3">Audit Details</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {facultyData.map((f) => (
                  <tr key={f.id} className="hover:bg-muted/30 transition">
                    <td className="px-4 py-3 text-xs">
                      <div className="flex items-center gap-2.5">
                        <UserAvatar
                          avatarUrl={f.avatarUrl}
                          name={f.name}
                          size="sm"
                        />
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="font-semibold">{f.name}</span>
                            <span className="rounded bg-primary/10 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-primary">
                              {f.role}
                            </span>
                          </div>
                          <div className="text-[11px] text-muted-foreground">
                            {f.designation}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs">
                      {f.employeeId}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-muted-foreground">
                      {formatScanTime(f.entryTime)}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-muted-foreground">
                      {formatScanTime(f.exitTime)}
                    </td>
                    <td className="px-4 py-3 text-xs">
                      <div className="flex flex-wrap gap-1">
                        {f.isLate && (
                          <span className="rounded bg-yellow-100 text-yellow-800 dark:bg-yellow-950/40 dark:text-yellow-300 px-1.5 py-0.5 text-[10px] font-bold">
                            Late
                          </span>
                        )}
                        {f.isHalfDay && (
                          <span className="rounded bg-orange-100 text-orange-800 dark:bg-orange-950/40 dark:text-orange-300 px-1.5 py-0.5 text-[10px] font-bold">
                            Half-Day
                          </span>
                        )}
                        {!f.isLate && !f.isHalfDay && (
                          <span className="text-muted-foreground font-mono">
                            —
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={f.status} />
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">
                      {f.remarks || (f.isMarked ? "Recorded" : "Not marked")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
