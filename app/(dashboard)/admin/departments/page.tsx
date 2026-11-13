"use client";

import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Building2, Plus, Edit2 } from "lucide-react";
import { toast } from "sonner";

export default function AdminDepartmentsPage() {
  const departments = [
    { id: "dept_1", name: "Computer Engineering", code: "COMP", years: "FE, SE, TE, BE", students: 300, faculty: 18, status: "ACTIVE" },
    { id: "dept_2", name: "Information Technology", code: "IT", years: "FE, SE, TE, BE", students: 280, faculty: 16, status: "READY_FOR_DEPLOYMENT" },
    { id: "dept_3", name: "Electronics & Telecommunication", code: "ENTC", years: "FE, SE, TE, BE", students: 240, faculty: 14, status: "PLANNED" },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Department Master Management"
        description="Section 1 &amp; 8.3: Architecture supports multi-department expansion beyond the initial Computer Engineering pilot"
      >
        <Button onClick={() => toast.info("Add Department modal active")}>
          <Plus className="mr-2 h-4 w-4" /> Add Department
        </Button>
      </PageHeader>

      <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b bg-muted/40 text-xs font-semibold uppercase text-muted-foreground">
              <tr>
                <th className="px-4 py-3">Department Name</th>
                <th className="px-4 py-3">Code</th>
                <th className="px-4 py-3">Academic Years</th>
                <th className="px-4 py-3">Registered Strength</th>
                <th className="px-4 py-3">Deployment Status</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {departments.map((d) => (
                <tr key={d.id} className="hover:bg-muted/30 transition">
                  <td className="px-4 py-3 font-semibold text-xs">{d.name}</td>
                  <td className="px-4 py-3 font-mono text-xs">{d.code}</td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">{d.years}</td>
                  <td className="px-4 py-3 text-xs">{d.students} Students • {d.faculty} Faculty</td>
                  <td className="px-4 py-3">
                    <span className="rounded bg-green-100 text-green-800 px-2 py-0.5 text-[10px] font-bold">
                      {d.status}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <Button variant="ghost" size="xs" onClick={() => toast.info(`Configuring ${d.code}`)}>
                      <Edit2 className="h-3.5 w-3.5 mr-1" /> Configure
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

