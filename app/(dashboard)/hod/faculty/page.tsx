"use client";

import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { MOCK_FACULTY } from "@/lib/mock-data";
import { Plus, Mail, Phone, BookOpen } from "lucide-react";
import Link from "next/link";

export default function HODFacultyDirectoryPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Department Faculty Directory"
        description="Head of Department Master Directory: Computer Engineering Faculty &amp; Teaching Portfolios"
      >
        <Link href="/hod/faculty/allocations">
          <Button size="sm">
            Manage Subject Allocations
          </Button>
        </Link>
      </PageHeader>

      <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b bg-muted/40 text-xs font-semibold uppercase text-muted-foreground">
              <tr>
                <th className="px-4 py-3">Faculty Name &amp; Designation</th>
                <th className="px-4 py-3">Employee ID</th>
                <th className="px-4 py-3">Official Email</th>
                <th className="px-4 py-3">Assigned Subjects</th>
                <th className="px-4 py-3">Weekly Teaching Load</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {MOCK_FACULTY.map((f) => (
                <tr key={f.id} className="hover:bg-muted/30 transition">
                  <td className="px-4 py-3 font-medium">
                    <div>{f.name}</div>
                    <div className="text-xs text-muted-foreground">{f.designation}</div>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs">{f.employeeId}</td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">{f.email}</td>
                  <td className="px-4 py-3 text-xs font-medium">
                    {f.subjects.join(", ")}
                  </td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">14 Hours/Week</td>
                  <td className="px-4 py-3">
                    <Link href="/hod/faculty/teaching-register">
                      <Button variant="ghost" size="xs">
                        <BookOpen className="mr-1 h-3.5 w-3.5" /> Teaching Register
                      </Button>
                    </Link>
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

