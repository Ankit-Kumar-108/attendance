"use client";

import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Plus, BookOpen, Edit2 } from "lucide-react";
import { toast } from "sonner";

export default function AdminSubjectsPage() {
  const subjects = [
    { id: "sub_1", code: "CS301", name: "Database Management Systems", year: "TE", type: "THEORY", credits: 4 },
    { id: "sub_2", code: "CS302", name: "Computer Networks", year: "TE", type: "THEORY", credits: 4 },
    { id: "sub_3", code: "CS303", name: "Operating Systems", year: "TE", type: "THEORY", credits: 4 },
    { id: "sub_4", code: "CS304", name: "Software Engineering", year: "TE", type: "THEORY", credits: 3 },
    { id: "sub_5", code: "CS305P", name: "Database & OS Laboratory", year: "TE", type: "PRACTICAL", credits: 2 },
    { id: "sub_6", code: "CS306", name: "Machine Learning", year: "TE", type: "THEORY", credits: 4 },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Department Subject Master"
        description="Configure engineering syllabus subjects, codes, theory/practical classifications, and credit weightages"
      >
        <Button onClick={() => toast.info("New subject form active")}>
          <Plus className="mr-2 h-4 w-4" /> Add Subject
        </Button>
      </PageHeader>

      <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b bg-muted/40 text-xs font-semibold uppercase text-muted-foreground">
              <tr>
                <th className="px-4 py-3">Subject Code</th>
                <th className="px-4 py-3">Subject Name</th>
                <th className="px-4 py-3">Academic Year</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Credits</th>
                <th className="px-4 py-3">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {subjects.map((s) => (
                <tr key={s.id} className="hover:bg-muted/30 transition">
                  <td className="px-4 py-3 font-mono font-bold text-xs text-primary">{s.code}</td>
                  <td className="px-4 py-3 font-semibold text-xs">{s.name}</td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">{s.year}</td>
                  <td className="px-4 py-3 text-xs">
                    <span className="rounded bg-muted px-2 py-0.5 text-[10px] font-bold">
                      {s.type}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs font-mono">{s.credits}</td>
                  <td className="px-4 py-3">
                    <Button variant="ghost" size="xs" onClick={() => toast.info(`Editing ${s.code}`)}>
                      <Edit2 className="h-3 w-3 mr-1" /> Edit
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

