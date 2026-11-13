"use client";

import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Plus, Layers } from "lucide-react";
import { toast } from "sonner";

export default function AdminBatchesPage() {
  const batches = [
    { id: "b_1", year: "Third Year (TE)", name: "TE-Division-A", tg: "Dr. Rajesh Kulkarni", students: 38, labBatches: "A1 (19), A2 (19)" },
    { id: "b_2", year: "Third Year (TE)", name: "TE-Division-B", tg: "Prof. Anjali Verma", students: 37, labBatches: "B1 (19), B2 (18)" },
    { id: "b_3", year: "Final Year (BE)", name: "BE-Division-A", tg: "Prof. Manish Shinde", students: 38, labBatches: "A1 (19), A2 (19)" },
    { id: "b_4", year: "Final Year (BE)", name: "BE-Division-B", tg: "Prof. Deepa Iyer", students: 37, labBatches: "B1 (19), B2 (18)" },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Student Batches &amp; Laboratory Sections"
        description="Configure student cohorts and Teacher Guardian ward mappings"
      >
        <Button onClick={() => toast.info("New batch form opened")}>
          <Plus className="mr-2 h-4 w-4" /> Add Batch
        </Button>
      </PageHeader>

      <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b bg-muted/40 text-xs font-semibold uppercase text-muted-foreground">
              <tr>
                <th className="px-4 py-3">Academic Year</th>
                <th className="px-4 py-3">Batch Name</th>
                <th className="px-4 py-3">Assigned Teacher Guardian</th>
                <th className="px-4 py-3">Strength</th>
                <th className="px-4 py-3">Lab Sub-Batches</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {batches.map((b) => (
                <tr key={b.id} className="hover:bg-muted/30 transition">
                  <td className="px-4 py-3 font-semibold text-xs text-primary">{b.year}</td>
                  <td className="px-4 py-3 font-medium text-xs">{b.name}</td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">{b.tg}</td>
                  <td className="px-4 py-3 text-xs font-mono">{b.students} Students</td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">{b.labBatches}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

