"use client";

import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Clock, MapPin, Edit3 } from "lucide-react";
import { toast } from "sonner";

export default function TGTimetableManagementPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Cohort Timetable Management"
        description="Teacher Guardian oversight: Daily lecture adjustments for Third Year (TE - Division A)"
      >
        <Button onClick={() => toast.info("Timetable editor active")}>
          <Edit3 className="mr-2 h-4 w-4" /> Edit Today's Timetable
        </Button>
      </PageHeader>

      <div className="rounded-xl border bg-card p-6 shadow-sm space-y-4">
        <h2 className="text-base font-semibold">Today&apos;s Active Lecture Schedule (Friday)</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-lg border p-3 bg-muted/20">
            <div className="text-xs text-muted-foreground flex items-center gap-1 mb-1">
              <Clock className="h-3.5 w-3.5 text-primary" /> 09:00 - 10:00 AM
            </div>
            <div className="font-semibold text-sm">Computer Networks (CS302)</div>
            <div className="text-xs text-muted-foreground mt-1">Prof. Anjali Verma • CR-301</div>
          </div>

          <div className="rounded-lg border p-3 bg-muted/20">
            <div className="text-xs text-muted-foreground flex items-center gap-1 mb-1">
              <Clock className="h-3.5 w-3.5 text-primary" /> 10:00 - 11:00 AM
            </div>
            <div className="font-semibold text-sm">Operating Systems (CS303)</div>
            <div className="text-xs text-muted-foreground mt-1">Dr. Rajesh Kulkarni (You) • CR-301</div>
          </div>

          <div className="rounded-lg border p-3 bg-muted/20">
            <div className="text-xs text-muted-foreground flex items-center gap-1 mb-1">
              <Clock className="h-3.5 w-3.5 text-primary" /> 11:15 - 12:15 PM
            </div>
            <div className="font-semibold text-sm">Software Engineering (CS304)</div>
            <div className="text-xs text-muted-foreground mt-1">Prof. Manish Shinde • CR-301</div>
          </div>

          <div className="rounded-lg border p-3 bg-muted/20">
            <div className="text-xs text-muted-foreground flex items-center gap-1 mb-1">
              <Clock className="h-3.5 w-3.5 text-primary" /> 01:00 - 03:00 PM
            </div>
            <div className="font-semibold text-sm">Mini Project Seminar</div>
            <div className="text-xs text-muted-foreground mt-1">TG Mentorship Committee • CR-301</div>
          </div>
        </div>
      </div>
    </div>
  );
}

