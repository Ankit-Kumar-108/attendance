"use client";

import { PageHeader } from "@/components/shared/page-header";
import { MOCK_USERS } from "@/lib/mock-data";
import { User, Mail, Phone, Building, Briefcase, Award } from "lucide-react";

export default function FacultyProfilePage() {
  const user = MOCK_USERS.faculty;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Faculty Profile &amp; Teaching Portfolio"
        description="Employee identity and department academic allocations"
      />

      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-xl border bg-card p-6 shadow-sm space-y-4">
          <h2 className="text-base font-semibold">Faculty Details</h2>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between border-b pb-2">
              <span className="text-muted-foreground">Full Name</span>
              <span className="font-medium">{user.name}</span>
            </div>
            <div className="flex justify-between border-b pb-2">
              <span className="text-muted-foreground">Employee ID</span>
              <span className="font-mono font-medium">{user.employeeId}</span>
            </div>
            <div className="flex justify-between border-b pb-2">
              <span className="text-muted-foreground">Designation</span>
              <span className="font-medium">{user.designation}</span>
            </div>
            <div className="flex justify-between border-b pb-2">
              <span className="text-muted-foreground">Department</span>
              <span className="font-medium">{user.department}</span>
            </div>
            <div className="flex justify-between border-b pb-2">
              <span className="text-muted-foreground">Email</span>
              <span className="font-medium">{user.email}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Contact Phone</span>
              <span className="font-medium">{user.phone}</span>
            </div>
          </div>
        </div>

        <div className="rounded-xl border bg-card p-6 shadow-sm space-y-4">
          <h2 className="text-base font-semibold">Allocated Teaching Subjects (HOD Approved)</h2>
          <div className="space-y-3">
            <div className="rounded-lg border p-3 bg-muted/20">
              <div className="font-semibold text-sm">Computer Networks (CS302)</div>
              <div className="text-xs text-muted-foreground mt-0.5">Third Year (TE) • 4 Lectures/Week • Theory</div>
            </div>
            <div className="rounded-lg border p-3 bg-muted/20">
              <div className="font-semibold text-sm">CN Laboratory (CS302P)</div>
              <div className="text-xs text-muted-foreground mt-0.5">Third Year (TE) • 6 Hours/Week • Practical Lab-4</div>
            </div>
            <div className="rounded-lg border p-3 bg-muted/20">
              <div className="font-semibold text-sm">Cybersecurity &amp; Cryptography (CS402)</div>
              <div className="text-xs text-muted-foreground mt-0.5">Final Year (BE) • 4 Lectures/Week • Theory</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

