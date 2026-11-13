"use client";

import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { MOCK_SUBSTITUTIONS } from "@/lib/mock-data";

export default function HODSubstitutionsReportPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Department Substitution Audit &amp; Reports"
        description="Section 11: Department-wide record of planned and emergency faculty substitutions across all cohorts"
      />

      <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b bg-muted/40 text-xs font-semibold uppercase text-muted-foreground">
              <tr>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Lecture Slot</th>
                <th className="px-4 py-3">Originally Scheduled</th>
                <th className="px-4 py-3">Actual Substitute Faculty</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Reason</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {MOCK_SUBSTITUTIONS.map((s) => (
                <tr key={s.id} className="hover:bg-muted/30 transition">
                  <td className="px-4 py-3 font-medium text-xs font-mono">{s.date}</td>
                  <td className="px-4 py-3 font-semibold text-xs">{s.lecture}</td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">{s.regularFaculty}</td>
                  <td className="px-4 py-3 text-xs font-medium text-primary">{s.substituteFaculty}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      s.type === "EMERGENCY" ? "bg-red-100 text-red-700" : "bg-blue-100 text-blue-700"
                    }`}>
                      {s.type}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">{s.reason}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={s.status} />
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

