"use client";

import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Plus, Edit2, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";

export default function HODAllocationsPage() {
  const allocations = [
    { id: "al_1", subject: "Computer Networks (CS302)", code: "CS302", year: "Third Year (TE)", faculty: "Prof. Anjali Verma", tg: "Dr. Rajesh Kulkarni", credits: 4 },
    { id: "al_2", subject: "Operating Systems (CS303)", code: "CS303", year: "Third Year (TE)", faculty: "Dr. Rajesh Kulkarni", tg: "Dr. Rajesh Kulkarni", credits: 4 },
    { id: "al_3", subject: "Software Engineering (CS304)", code: "CS304", year: "Third Year (TE)", faculty: "Prof. Manish Shinde", tg: "Dr. Rajesh Kulkarni", credits: 3 },
    { id: "al_4", subject: "Machine Learning (CS306)", code: "CS306", year: "Third Year (TE)", faculty: "Prof. Deepa Iyer", tg: "Dr. Rajesh Kulkarni", credits: 4 },
    { id: "al_5", subject: "Advanced Database Systems (CS401)", code: "CS401", year: "Final Year (BE)", faculty: "Dr. Suresh Patil (HOD)", tg: "Prof. Manish Shinde", credits: 4 },
    { id: "al_6", subject: "Cybersecurity & Cryptography (CS402)", code: "CS402", year: "Final Year (BE)", faculty: "Prof. Anjali Verma", tg: "Prof. Manish Shinde", credits: 4 },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Faculty Subject &amp; TG Allocations"
        description="Section 5.4: HOD academic allocation authority across engineering subjects, teaching loads, and Teacher Guardian batches"
      >
        <Button onClick={() => toast.info("Allocation modification dialog active")}>
          <Plus className="mr-2 h-4 w-4" /> Create New Allocation
        </Button>
      </PageHeader>

      <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b bg-muted/40 text-xs font-semibold uppercase text-muted-foreground">
              <tr>
                <th className="px-4 py-3">Subject &amp; Code</th>
                <th className="px-4 py-3">Academic Year</th>
                <th className="px-4 py-3">Allocated Faculty</th>
                <th className="px-4 py-3">Assigned Teacher Guardian</th>
                <th className="px-4 py-3">Credits</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {allocations.map((a) => (
                <tr key={a.id} className="hover:bg-muted/30 transition">
                  <td className="px-4 py-3 font-semibold text-xs">
                    <div>{a.subject}</div>
                    <div className="text-muted-foreground font-mono">{a.code}</div>
                  </td>
                  <td className="px-4 py-3 text-xs">{a.year}</td>
                  <td className="px-4 py-3 text-xs font-medium text-primary">{a.faculty}</td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">{a.tg}</td>
                  <td className="px-4 py-3 text-xs font-mono">{a.credits}</td>
                  <td className="px-4 py-3">
                    <Button variant="ghost" size="xs" onClick={() => toast.info(`Editing ${a.code}`)}>
                      <Edit2 className="mr-1 h-3.5 w-3.5" /> Modify
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

