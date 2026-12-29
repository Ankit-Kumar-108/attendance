"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { UserAvatar } from "@/components/shared/user-avatar";
import { Button } from "@/components/ui/button";
import { CardSkeleton, TableSkeleton } from "@/components/shared/loading-skeleton";
import { EmptyState } from "@/components/shared/empty-state";
import InfiniteScrollTrigger from "@/components/shared/infinite-scroll-trigger";
import { Download, Filter, Users } from "lucide-react";
import { toast } from "sonner";

interface CohortSummary {
  id: string;
  name: string;
  registered: number;
  presentToday: number;
  rate: number;
}

interface AcademicYearOption {
  id: string;
  name: string;
  year: string;
  batches: { id: string; name: string }[];
}

interface StudentRow {
  id: string;
  name: string;
  avatarUrl: string | null;
  enrollmentNo: string;
  rollNo: string | null;
  academicYear: { id: string; name: string };
  batch: { id: string; name: string };
  attendancePercentage: number;
  todayStatus: string;
  isDeficit: boolean;
}

export default function HODStudentsAttendancePage() {
  const [cohorts, setCohorts] = useState<CohortSummary[]>([]);
  const [academicYears, setAcademicYears] = useState<AcademicYearOption[]>([]);
  const [students, setStudents] = useState<StudentRow[]>([]);
  const [selectedYearId, setSelectedYearId] = useState("");
  const [selectedBatchId, setSelectedBatchId] = useState("");
  const [loading, setLoading] = useState(true);
  const [hasMore, setHasMore] = useState(false);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const tableContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        const params = new URLSearchParams({ limit: "20" });
        if (selectedYearId) params.set("academicYearId", selectedYearId);
        if (selectedBatchId) params.set("batchId", selectedBatchId);

        const res = await fetch(`/api/hod/students/attendance?${params.toString()}`);
        if (!res.ok) {
          toast.error("Failed to fetch student attendance");
          return;
        }

        const result = (await res.json()) as {
          cohorts: CohortSummary[];
          academicYears: AcademicYearOption[];
          data: StudentRow[];
          hasMore: boolean;
          nextCursor: string | null;
        };

        setCohorts(result.cohorts ?? []);
        setAcademicYears(result.academicYears ?? []);
        setStudents(result.data ?? []);
        setHasMore(Boolean(result.hasMore));
        setNextCursor(result.nextCursor ?? null);
      } catch {
        toast.error("Failed to fetch student attendance");
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [selectedYearId, selectedBatchId]);

  const loadMore = useCallback(async () => {
    if (!hasMore || isLoadingMore || !nextCursor) return;
    setIsLoadingMore(true);
    try {
      const params = new URLSearchParams({ limit: "20", cursor: nextCursor });
      if (selectedYearId) params.set("academicYearId", selectedYearId);
      if (selectedBatchId) params.set("batchId", selectedBatchId);

      const res = await fetch(`/api/hod/students/attendance?${params.toString()}`);
      if (!res.ok) return;

      const result = (await res.json()) as {
        data: StudentRow[];
        hasMore: boolean;
        nextCursor: string | null;
      };
      setStudents((prev) => [...prev, ...(result.data ?? [])]);
      setHasMore(Boolean(result.hasMore));
      setNextCursor(result.nextCursor ?? null);
    } finally {
      setIsLoadingMore(false);
    }
  }, [hasMore, isLoadingMore, nextCursor, selectedYearId, selectedBatchId]);

  const selectedYear = academicYears.find((y) => y.id === selectedYearId);
  const availableBatches = selectedYear?.batches ?? [];
  const totalRegistered = cohorts.reduce((sum, c) => sum + c.registered, 0);

  const handleYearChange = (yearId: string) => {
    setSelectedYearId(yearId);
    setSelectedBatchId("");
  };

  const handleExportCsv = () => {
    if (students.length === 0) {
      toast.error("No student records to export");
      return;
    }
    const header = ["Roll No", "Name", "Enrollment No", "Year", "Batch", "Attendance %", "Eligibility", "Today Status"];
    const rows = students.map((s) => [
      s.rollNo ?? "",
      `"${s.name.replaceAll('"', '""')}"`,
      s.enrollmentNo,
      s.academicYear.name,
      s.batch.name,
      String(s.attendancePercentage),
      s.isDeficit ? "DEFICIT" : "ELIGIBLE",
      s.todayStatus,
    ]);
    const csv = [header.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "department-student-attendance.csv";
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Attendance report exported");
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Department-Wide Student Attendance"
        description={
          totalRegistered > 0
            ? `Attendance oversight across ${totalRegistered} students in FE, SE, TE, and BE cohorts`
            : "Attendance oversight across all engineering cohorts"
        }
      >
        <Button variant="outline" size="sm" onClick={handleExportCsv} disabled={students.length === 0}>
          <Download className="mr-2 h-4 w-4" /> Export CSV
        </Button>
      </PageHeader>

      {/* Cohort Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {loading && cohorts.length === 0
          ? Array.from({ length: 4 }).map((_, i) => <CardSkeleton key={i} />)
          : cohorts.map((c) => {
              const isActive = selectedYearId === c.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => handleYearChange(isActive ? "" : c.id)}
                  className={`rounded-xl border p-5 shadow-sm space-y-2 text-left transition ${
                    isActive
                      ? "border-primary bg-primary/5 ring-1 ring-primary"
                      : "bg-card hover:bg-muted/40"
                  }`}
                >
                  <div className="text-xs font-semibold text-muted-foreground uppercase">
                    {c.name}
                  </div>
                  <div className="text-2xl font-bold font-mono text-primary">
                    {c.rate}%
                  </div>
                  <div className="text-xs text-muted-foreground flex justify-between">
                    <span>{c.presentToday} Present Today</span>
                    <span>{c.registered} Registered</span>
                  </div>
                </button>
              );
            })}
      </div>

      {/* Filters */}
      <div className="rounded-xl border bg-card p-4 shadow-sm flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div className="flex flex-wrap items-end gap-3">
          <div>
            <label
              htmlFor="hod-year-filter"
              className="block text-[11px] font-semibold text-muted-foreground uppercase mb-1"
            >
              Academic Year
            </label>
            <select
              id="hod-year-filter"
              value={selectedYearId}
              onChange={(e) => handleYearChange(e.target.value)}
              className="rounded-lg border bg-background px-3 py-1.5 text-xs font-medium min-w-[140px]"
            >
              <option value="">All Years</option>
              {academicYears.map((y) => (
                <option key={y.id} value={y.id}>
                  {y.name} ({y.year})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="hod-batch-filter"
              className="block text-[11px] font-semibold text-muted-foreground uppercase mb-1"
            >
              Batch
            </label>
            <select
              id="hod-batch-filter"
              value={selectedBatchId}
              onChange={(e) => setSelectedBatchId(e.target.value)}
              disabled={!selectedYearId || availableBatches.length === 0}
              className="rounded-lg border bg-background px-3 py-1.5 text-xs font-medium min-w-[140px] disabled:opacity-50"
            >
              <option value="">All Batches</option>
              {availableBatches.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {(selectedYearId || selectedBatchId) && (
          <Button
            size="xs"
            variant="ghost"
            onClick={() => handleYearChange("")}
            className="self-start sm:self-end"
          >
            <Filter className="mr-1 h-3.5 w-3.5" /> Clear Filters
          </Button>
        )}
      </div>

      {/* Detailed Table / Mobile Cards */}
      <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
        <div className="p-4 border-b flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-semibold">Student Attendance Registry</h2>
          <div className="text-xs text-muted-foreground">
            {selectedYear
              ? `${selectedYear.name}${
                  selectedBatchId
                    ? ` • ${availableBatches.find((b) => b.id === selectedBatchId)?.name ?? ""}`
                    : ""
                }`
              : "All Cohorts"}{" "}
            • {students.length} loaded
          </div>
        </div>

        {loading ? (
          <div className="p-4">
            <TableSkeleton rows={5} columns={6} />
          </div>
        ) : students.length === 0 ? (
          <EmptyState
            title="No Students Found"
            description="No student attendance records match the selected cohort filter."
            icon={<Users className="h-8 w-8" />}
          />
        ) : (
          <div
            ref={tableContainerRef}
            className="max-h-[65vh] md:max-h-[500px] overflow-y-auto overflow-x-auto"
          >
            {/* Mobile Cards */}
            <div className="divide-y md:hidden">
              {students.map((s) => (
                <div key={s.id} className="p-4 space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <UserAvatar name={s.name} avatarUrl={s.avatarUrl} size="md" />
                      <div className="min-w-0">
                        <div className="font-semibold text-sm truncate">{s.name}</div>
                        <div className="text-[11px] text-muted-foreground truncate">
                          {s.academicYear.name} - {s.batch.name}
                          {s.rollNo ? ` • Roll: ${s.rollNo}` : ""}
                        </div>
                      </div>
                    </div>
                    <StatusBadge status={s.todayStatus} />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-mono text-muted-foreground">{s.enrollmentNo}</span>
                    <div className="flex items-center gap-2">
                      <span
                        className={`font-bold font-mono ${
                          s.isDeficit ? "text-destructive" : "text-green-600"
                        }`}
                      >
                        {s.attendancePercentage}%
                      </span>
                      {s.isDeficit ? (
                        <span className="rounded bg-destructive/10 text-destructive px-2 py-0.5 font-bold text-[10px]">
                          DEFICIT (&lt;75%)
                        </span>
                      ) : (
                        <span className="rounded bg-green-100 text-green-800 dark:bg-green-950/40 dark:text-green-300 px-2 py-0.5 font-bold text-[10px]">
                          ELIGIBLE
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Table */}
            <table className="hidden md:table w-full text-left text-sm">
              <thead className="sticky top-0 z-10 border-b bg-muted text-xs font-semibold uppercase text-muted-foreground">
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
                {students.map((s) => (
                  <tr key={s.id} className="hover:bg-muted/30 transition">
                    <td className="px-4 py-3 font-medium text-xs">
                      <div className="flex items-center gap-2.5">
                        <UserAvatar name={s.name} avatarUrl={s.avatarUrl} size="sm" />
                        <div>
                          <div>{s.name}</div>
                          <div className="text-muted-foreground">
                            Roll: {s.rollNo || "—"}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs">{s.enrollmentNo}</td>
                    <td className="px-4 py-3 text-xs">
                      {s.academicYear.name} - {s.batch.name}
                    </td>
                    <td className="px-4 py-3 font-bold font-mono text-xs">
                      <span className={s.isDeficit ? "text-destructive" : "text-green-600"}>
                        {s.attendancePercentage}%
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs">
                      {s.isDeficit ? (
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
                      <StatusBadge status={s.todayStatus} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <InfiniteScrollTrigger
              hasMore={hasMore}
              isLoadingMore={isLoadingMore}
              onLoadMore={loadMore}
              rootMargin="100px"
              scrollContainerRef={tableContainerRef}
            />
          </div>
        )}
      </div>
    </div>
  );
}
