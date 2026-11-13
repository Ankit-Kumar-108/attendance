"use client";

import { useState } from "react";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Plus, Calendar, CheckCircle2, ShieldAlert } from "lucide-react";
import { toast } from "sonner";

export default function HODAcademicCalendarPage() {
  const [calendarEntries, setCalendarEntries] = useState([
    { id: "cal_1", date: "2026-11-13", type: "WORKING", description: "Regular Academic Teaching Day", eligible: true },
    { id: "cal_2", date: "2026-11-14", type: "WORKING", description: "Regular Teaching Day (Saturday schedule)", eligible: true },
    { id: "cal_3", date: "2026-11-15", type: "HOLIDAY", description: "Sunday - Weekly Department Closure", eligible: false },
    { id: "cal_4", date: "2026-11-25", type: "SPECIAL", description: "Guru Nanak Jayanti (Declared Gazetted Holiday)", eligible: false },
    { id: "cal_5", date: "2026-12-01", type: "EXAM", description: "Semester End In-Semester Assessment (ISA)", eligible: true },
  ]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Academic Calendar &amp; Working Days"
        description="Section 12: Define working days, official holidays, and exam days. Declared holidays are automatically excluded from attendance denominator."
      >
        <Button onClick={() => toast.info("New calendar entry form opened")}>
          <Plus className="mr-2 h-4 w-4" /> Declare Calendar Day
        </Button>
      </PageHeader>

      <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b bg-muted/40 text-xs font-semibold uppercase text-muted-foreground">
              <tr>
                <th className="px-4 py-3">Calendar Date</th>
                <th className="px-4 py-3">Classification</th>
                <th className="px-4 py-3">Official Description</th>
                <th className="px-4 py-3">Attendance Eligibility</th>
                <th className="px-4 py-3">Status in Denominator</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {calendarEntries.map((c) => (
                <tr key={c.id} className="hover:bg-muted/30 transition">
                  <td className="px-4 py-3 font-medium text-xs font-mono">{c.date}</td>
                  <td className="px-4 py-3 text-xs">
                    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      c.type === "WORKING"
                        ? "bg-green-100 text-green-800"
                        : c.type === "HOLIDAY"
                        ? "bg-red-100 text-red-800"
                        : "bg-blue-100 text-blue-800"
                    }`}>
                      {c.type}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs">{c.description}</td>
                  <td className="px-4 py-3 text-xs">
                    {c.eligible ? (
                      <span className="text-green-600 font-medium">Eligible (Punches Tracked)</span>
                    ) : (
                      <span className="text-muted-foreground">Excluded (Zero Punches)</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-xs font-medium">
                    {c.eligible ? "Counts towards 100 days" : "Excluded from denominator"}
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

