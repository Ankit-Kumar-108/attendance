"use client";

import { useState } from "react";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Check, X, ShieldAlert } from "lucide-react";
import { toast } from "sonner";

export default function HODCorrectionsPage() {
  const [facultyCorrections, setFacultyCorrections] = useState([
    {
      id: "fc_1",
      faculty: "Prof. Manish Shinde",
      employeeId: "EMP-112",
      date: "2026-11-09",
      current: "ABSENT",
      requested: "PRESENT",
      reason: "Conducted morning laboratory from 09:00 AM; forgot to scan Faculty Room QR upon arrival",
      status: "PENDING",
    },
  ]);

  const handleDecision = (id: string, action: "APPROVED" | "REJECTED") => {
    setFacultyCorrections(
      facultyCorrections.map((c) => (c.id === id ? { ...c, status: action } : c))
    );
    if (action === "APPROVED") {
      toast.success("Faculty attendance correction approved by HOD! Appended to audit log.");
    } else {
      toast.error("Correction request rejected.");
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Faculty Attendance Correction Decisions"
        description="Section 14.2: Direct HOD approval authority for faculty attendance corrections with immutable audit history"
      />

      <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b bg-muted/40 text-xs font-semibold uppercase text-muted-foreground">
              <tr>
                <th className="px-4 py-3">Faculty Member</th>
                <th className="px-4 py-3">Disputed Date</th>
                <th className="px-4 py-3">Current → Requested</th>
                <th className="px-4 py-3">Stated Technical Reason</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">HOD Action</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {facultyCorrections.map((c) => (
                <tr key={c.id} className="hover:bg-muted/30 transition">
                  <td className="px-4 py-3 font-semibold text-xs">
                    <div>{c.faculty}</div>
                    <div className="text-muted-foreground font-mono">{c.employeeId}</div>
                  </td>
                  <td className="px-4 py-3 text-xs">{c.date}</td>
                  <td className="px-4 py-3 text-xs">
                    <span className="text-destructive font-semibold">{c.current}</span>
                    <span className="mx-1 text-muted-foreground">→</span>
                    <span className="text-green-600 font-semibold">{c.requested}</span>
                  </td>
                  <td className="px-4 py-3 text-xs max-w-sm text-muted-foreground">
                    {c.reason}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={c.status} />
                  </td>
                  <td className="px-4 py-3">
                    {c.status === "PENDING" ? (
                      <div className="flex items-center gap-1.5">
                        <Button
                          size="xs"
                          className="bg-green-600 hover:bg-green-700"
                          onClick={() => handleDecision(c.id, "APPROVED")}
                        >
                          <Check className="mr-1 h-3.5 w-3.5" /> Approve
                        </Button>
                        <Button
                          size="xs"
                          variant="destructive"
                          onClick={() => handleDecision(c.id, "REJECTED")}
                        >
                          <X className="mr-1 h-3.5 w-3.5" /> Reject
                        </Button>
                      </div>
                    ) : (
                      <span className="text-xs text-muted-foreground italic">Logged in Immutable Audit</span>
                    )}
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
