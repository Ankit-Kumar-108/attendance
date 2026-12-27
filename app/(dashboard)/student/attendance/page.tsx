"use client";

import { useEffect, useState } from "react";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Calendar, Filter, Download } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
import { TableSkeleton } from "@/components/shared/loading-skeleton";
import { EmptyState } from "@/components/shared/empty-state";

interface AttendanceResponse {
  id: string;
  status: string;
  studentProfileId: string;
  date: string;
  markedById: string | null;
  markedAt: string | null;
  remarks: string | null;
  createdAt: string;
  updatedAt: string;
  totalDays: number;
  exemptedDays: number;
  presentDays: number;
  eligibleDays: number;
  attendancePercentage: number;
}

export default function StudentAttendancePage() {
  const [filterStatus, setFilterStatus] = useState<string>("ALL");
  const [attendanceData, setAttendanceData] = useState<
    AttendanceResponse[] | null
  >(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        const res = await fetch("/api/student/attendance");
        if (!res.ok) {
          toast.error("Fetch Failed");
          return;
        }
        const data = (await res.json()) as { data: AttendanceResponse[] };
        setAttendanceData(data.data);
      } catch (error) {
        toast.error("Fetch Failed");
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  const filtered =
    filterStatus === "ALL"
      ? attendanceData
      : attendanceData?.filter((r) => r.status === filterStatus);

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
          <Button
            variant="outline"
            size="sm"
            onClick={() => alert("Downloading attendance report...")}
          >
            <Download className="mr-2 h-4 w-4" /> Export CSV
          </Button>
        </div>
      </PageHeader>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b pb-3">
        <Filter className="h-4 w-4 text-muted-foreground mr-1" />
        {["ALL", "PRESENT", "LATE", "ABSENT", "APPROVED_LEAVE", "EXEMPTED"].map(
          (status) => (
            <Button
              key={status}
              size="xs"
              variant={filterStatus === status ? "default" : "outline"}
              onClick={() => setFilterStatus(status)}
            >
              {status.replace("_", " ")}
            </Button>
          ),
        )}
      </div>

      {/* Table */}
      <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          {isLoading ? (
            <TableSkeleton columns={5} rows={5} />
          ) : filtered?.length == 0 ? (
            <EmptyState title="No Records Found" description="No attendance records found. Try adjusting your filters." />
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="border-b bg-muted/40 text-xs font-semibold uppercase text-muted-foreground">
                <tr>
                  <th className="px-4 py-3">Date & Day</th>
                  <th className="px-4 py-3">First Valid Punch</th>
                  <th className="px-4 py-3">Verification Source</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Edge / Sync Audit</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {filtered?.map((record) => (
                  <tr key={record.id} className="hover:bg-muted/30 transition">
                    <td className="px-4 py-3 font-medium">
                      <div>{new Date(record.date).toDateString()}</div>
                      <div className="text-xs text-muted-foreground">
                        {new Date(record.date).toLocaleDateString("en-US", {
                          weekday: "long", timeZone: "UTC"
                        })}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground font-mono text-xs">
                      {record.markedAt ? new Date(record.markedAt).toLocaleTimeString([], {
                        hour: "2-digit", minute: "2-digit"}) : "--"}
                    </td>
                    <td className="px-4 py-3 text-xs">{record.markedById ? "Manual Approval" : "Hardware Punch"}</td>
                    <td className="px-4 py-3">
                      <StatusBadge status={record.status} />
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">
                      {record.remarks || "--"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
