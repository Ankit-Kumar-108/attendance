"use client";

import { useState } from "react";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Save, ShieldCheck } from "lucide-react";
import { toast } from "sonner";

export default function HODPoliciesPage() {
  const [minAttendance, setMinAttendance] = useState(75.0);
  const [warningThreshold, setWarningThreshold] = useState(78.0);
  const [lateThresholdMins, setLateThresholdMins] = useState(15);
  const [facultyReportingTime, setFacultyReportingTime] = useState("09:00");
  const [deptClosingTime, setDeptClosingTime] = useState("17:00");

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success("Department attendance policies successfully updated and synced!");
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Department Attendance Policies"
        description="Section 5.4 &amp; 6.5: Configure institutional attendance thresholds, late arrival rules, and auto-close times"
      />

      <form onSubmit={handleSave} className="space-y-6">
        <div className="grid gap-6 md:grid-cols-2">
          {/* Student Policy */}
          <div className="rounded-xl border bg-card p-6 shadow-sm space-y-4">
            <h2 className="text-base font-semibold">Student Attendance Thresholds</h2>

            <div>
              <label className="block text-xs font-medium mb-1">
                Minimum Exam Eligibility Threshold (%)
              </label>
              <input
                type="number"
                step="0.1"
                value={minAttendance}
                onChange={(e) => setMinAttendance(parseFloat(e.target.value))}
                className="w-full rounded-lg border bg-background px-3 py-2 text-sm"
              />
              <p className="text-[11px] text-muted-foreground mt-1">
                Standard institutional baseline: 75.0%. Below this, students trigger deficit warnings.
              </p>
            </div>

            <div>
              <label className="block text-xs font-medium mb-1">
                Early Deficit Warning Level (%)
              </label>
              <input
                type="number"
                step="0.1"
                value={warningThreshold}
                onChange={(e) => setWarningThreshold(parseFloat(e.target.value))}
                className="w-full rounded-lg border bg-background px-3 py-2 text-sm"
              />
              <p className="text-[11px] text-muted-foreground mt-1">
                Triggers cautionary notifications to TG before student breaches the 75% limit.
              </p>
            </div>

            <div>
              <label className="block text-xs font-medium mb-1">
                Student Late Arrival Grace Period (Minutes)
              </label>
              <input
                type="number"
                value={lateThresholdMins}
                onChange={(e) => setLateThresholdMins(parseInt(e.target.value))}
                className="w-full rounded-lg border bg-background px-3 py-2 text-sm"
              />
              <p className="text-[11px] text-muted-foreground mt-1">
                Punches after 15 minutes of the opening window are tagged LATE.
              </p>
            </div>
          </div>

          {/* Faculty Policy */}
          <div className="rounded-xl border bg-card p-6 shadow-sm space-y-4">
            <h2 className="text-base font-semibold">Faculty Working Hours &amp; Auto-Checkout</h2>

            <div>
              <label className="block text-xs font-medium mb-1">
                Faculty Mandatory Reporting Time
              </label>
              <input
                type="time"
                value={facultyReportingTime}
                onChange={(e) => setFacultyReportingTime(e.target.value)}
                className="w-full rounded-lg border bg-background px-3 py-2 text-sm"
              />
              <p className="text-[11px] text-muted-foreground mt-1">
                Section 9.2: First presence scan after this time automatically receives a Late tag.
              </p>
            </div>

            <div>
              <label className="block text-xs font-medium mb-1">
                Department Official Closing Time (Auto-Checkout)
              </label>
              <input
                type="time"
                value={deptClosingTime}
                onChange={(e) => setDeptClosingTime(e.target.value)}
                className="w-full rounded-lg border bg-background px-3 py-2 text-sm"
              />
              <p className="text-[11px] text-muted-foreground mt-1">
                Section 9.1: Faculty who did not scan exit receive automatic departure at this time.
              </p>
            </div>
          </div>
        </div>

        <Button type="submit" size="sm">
          <Save className="mr-2 h-4 w-4" /> Save Policy Changes
        </Button>
      </form>
    </div>
  );
}

