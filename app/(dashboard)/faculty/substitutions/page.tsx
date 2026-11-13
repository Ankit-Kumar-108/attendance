"use client";

import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { ArrowLeftRight, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";

export default function FacultySubstitutionsPage() {
  const substitutions = [
    {
      id: "sub_101",
      date: "2026-11-14",
      lecture: "Software Engineering (CS304)",
      time: "11:15 AM - 12:15 PM",
      room: "CR-301",
      regularFaculty: "Prof. Manish Shinde",
      reason: "Emergency medical leave",
      type: "EMERGENCY",
      status: "APPROVED",
      assignedBy: "Dr. Rajesh Kulkarni (TG)",
    },
    {
      id: "sub_102",
      date: "2026-11-18",
      lecture: "Cloud Computing (CS308)",
      time: "02:00 PM - 03:00 PM",
      room: "CR-301",
      regularFaculty: "Dr. Rajesh Kulkarni",
      reason: "Attending NAAC steering committee meeting",
      type: "PLANNED",
      status: "APPROVED",
      assignedBy: "Dr. Rajesh Kulkarni (TG)",
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Assigned Substitutions"
        description="Section 11: Authorized substitute teaching assignments. Scanning the classroom QR automatically records you as the actual substitute."
      />

      <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
        <div className="p-4 border-b">
          <h2 className="text-sm font-semibold">Substitutions Handled by You</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b bg-muted/40 text-xs font-semibold uppercase text-muted-foreground">
              <tr>
                <th className="px-4 py-3">Date &amp; Time</th>
                <th className="px-4 py-3">Scheduled Subject</th>
                <th className="px-4 py-3">Regular Faculty</th>
                <th className="px-4 py-3">Classroom</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {substitutions.map((sub) => (
                <tr key={sub.id} className="hover:bg-muted/30 transition">
                  <td className="px-4 py-3 font-medium text-xs">
                    <div>{sub.date}</div>
                    <div className="text-muted-foreground">{sub.time}</div>
                  </td>
                  <td className="px-4 py-3 font-semibold text-xs">{sub.lecture}</td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">{sub.regularFaculty}</td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">{sub.room}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      sub.type === "EMERGENCY" ? "bg-red-100 text-red-700" : "bg-blue-100 text-blue-700"
                    }`}>
                      {sub.type}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={sub.status} />
                  </td>
                  <td className="px-4 py-3">
                    <Button
                      size="xs"
                      onClick={() => toast.success(`Substitute session prepared for ${sub.lecture}`)}
                    >
                      <ArrowLeftRight className="mr-1.5 h-3.5 w-3.5" /> Start Substitute Lecture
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

