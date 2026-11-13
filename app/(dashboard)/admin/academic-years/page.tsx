"use client";

import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Plus, GraduationCap } from "lucide-react";
import { toast } from "sonner";

export default function AdminAcademicYearsPage() {
  const years = [
    { id: "ay_1", code: "FE", name: "First Year Engineering", academicTerm: "2024-25", batches: "Div A, Div B", students: 74, active: true },
    { id: "ay_2", code: "SE", name: "Second Year Engineering", academicTerm: "2024-25", batches: "Div A, Div B", students: 76, active: true },
    { id: "ay_3", code: "TE", name: "Third Year Engineering", academicTerm: "2024-25", batches: "Div A, Div B", students: 75, active: true },
    { id: "ay_4", code: "BE", name: "Final Year Engineering", academicTerm: "2024-25", batches: "Div A, Div B", students: 75, active: true },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Academic Year Configurations"
        description="Section 6.1: Define academic cohorts for permanent static classroom QR identities"
      >
        <Button onClick={() => toast.info("New Academic Year builder")}>
          <Plus className="mr-2 h-4 w-4" /> Add Academic Year
        </Button>
      </PageHeader>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {years.map((y) => (
          <div key={y.id} className="rounded-xl border bg-card p-5 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xl font-bold font-mono text-primary">{y.code}</span>
              <span className="rounded bg-green-100 text-green-800 text-[10px] font-bold px-2 py-0.5">
                Active Cohort
              </span>
            </div>
            <div>
              <div className="font-semibold text-sm">{y.name}</div>
              <div className="text-xs text-muted-foreground">Session: {y.academicTerm}</div>
            </div>
            <div className="text-xs text-muted-foreground border-t pt-2 flex justify-between">
              <span>{y.batches}</span>
              <span className="font-semibold text-foreground">{y.students} Students</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

