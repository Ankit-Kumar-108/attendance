"use client";

import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { Button } from "@/components/ui/button";
import { CalendarCheck, Download, Award, CheckCircle2, AlertCircle } from "lucide-react";

export default function SemesterReportPage() {
  // Semester math per specification:
  // Total eligible working days: 100
  // Approved leave: 10
  // Effective denominator = 100 - 10 = 90
  // Present days = 78
  // Percentage = (78 / 90) * 100 = 86.67%
  const totalWorkingDays = 100;
  const approvedLeaves = 10;
  const presentDays = 78;
  const lateDays = 4;
  const absentDays = 12;
  const denominator = totalWorkingDays - approvedLeaves;
  const attendancePercentage = Number(((presentDays / denominator) * 100).toFixed(2));
  const isEligibleForExam = attendancePercentage >= 75;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Semester Attendance Report"
        description="Term: Semester V (July 2026 – November 2026) • Department of Computer Engineering"
      >
        <Button variant="outline" size="sm" onClick={() => alert("Generating official semester transcript...")}>
          <Download className="mr-2 h-4 w-4" /> Download PDF Transcript
        </Button>
      </PageHeader>

      {/* Main KPI Banner */}
      <div className={`rounded-xl border p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 ${
        isEligibleForExam ? "bg-green-50/50 border-green-200 dark:bg-green-950/20 dark:border-green-800" : "bg-red-50/50 border-red-200 dark:bg-red-950/20 dark:border-red-800"
      }`}>
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            {isEligibleForExam ? (
              <CheckCircle2 className="h-5 w-5 text-green-600" />
            ) : (
              <AlertCircle className="h-5 w-5 text-red-600" />
            )}
            <span className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
              Examination Eligibility Status
            </span>
          </div>
          <h2 className="text-2xl font-bold">
            {isEligibleForExam ? "ELIGIBLE FOR UNIVERSITY EXAMINATIONS" : "DEBARRED / UNDER DEFICIT REVIEW"}
          </h2>
          <p className="text-xs text-muted-foreground">
            Instituted minimum threshold is 75.00%. Your cumulative rate is <strong className="text-foreground">{attendancePercentage}%</strong>.
          </p>
        </div>

        <div className="text-right">
          <div className="text-4xl font-extrabold text-primary font-mono">
            {attendancePercentage}%
          </div>
          <div className="text-xs text-muted-foreground mt-1">Calculated per Specification Formula</div>
        </div>
      </div>

      {/* Stats Breakdown */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Working Days"
          value={totalWorkingDays}
          description="Declared working days in academic calendar"
          icon={CalendarCheck}
        />
        <StatCard
          title="Approved Leaves"
          value={approvedLeaves}
          description="Excluded from formula denominator"
          icon={Award}
        />
        <StatCard
          title="Effective Denominator"
          value={`${denominator} Days`}
          description="100 Working Days - 10 Leaves"
          icon={CalendarCheck}
        />
        <StatCard
          title="Days Present / On Time"
          value={`${presentDays} Days`}
          description={`Including ${lateDays} recorded late punches`}
          icon={CheckCircle2}
        />
      </div>

      {/* Formula Explanation Card */}
      <div className="rounded-xl border bg-card p-6 shadow-sm">
        <h3 className="text-base font-semibold mb-2">Institutional Attendance Computation Formula</h3>
        <p className="text-xs text-muted-foreground leading-relaxed mb-4">
          Pursuant to Section 6.5 of the Technical Project Specification, approved leaves are excluded from the attendance denominator so students are not penalized for authorized duty or medical exemptions:
        </p>
        <div className="rounded-lg bg-muted p-4 font-mono text-xs flex flex-col md:flex-row items-center justify-between gap-4">
          <div>
            Attendance % = (Present Eligible Days / (Eligible Working Days − Approved Leave)) × 100
          </div>
          <div className="text-primary font-bold">
            ({presentDays} / ({totalWorkingDays} − {approvedLeaves})) × 100 = {attendancePercentage}%
          </div>
        </div>
      </div>
    </div>
  );
}

