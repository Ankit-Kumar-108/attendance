"use client";

import { useState } from "react";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { MOCK_CORRECTIONS } from "@/lib/mock-data";
import { Check, X, ShieldAlert } from "lucide-react";
import { toast } from "sonner";

export default function TGCorrectionsReviewPage() {
  const [corrections, setCorrections] = useState(MOCK_CORRECTIONS);

  const handleDecision = (id: string, action: "APPROVED" | "REJECTED") => {
    setCorrections(
      corrections.map((c) => (c.id === id ? { ...c, status: action } : c))
    );
    if (action === "APPROVED") {
      toast.success("Attendance correction approved! Linked audit entry generated.");
    } else {
      toast.error("Correction request rejected.");
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Student Attendance Corrections"
        description="Section 14.1: Review student dispute requests submitted within the 24-hour window."
      />

      <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b bg-muted/40 text-xs font-semibold uppercase text-muted-foreground">
              <tr>
                <th className="px-4 py-3">Student</th>
                <th className="px-4 py-3">Disputed Date</th>
                <th className="px-4 py-3">Current → Requested</th>
                <th className="px-4 py-3">Student's Stated Reason</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">TG Decision</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {corrections.map((c) => (
                <tr key={c.id} className="hover:bg-muted/30 transition">
                  <td className="px-4 py-3 font-medium text-xs">
                    <div>{c.studentName}</div>
                    <div className="text-muted-foreground font-mono">{c.enrollmentNo}</div>
                  </td>
                  <td className="px-4 py-3 text-xs">{c.date}</td>
                  <td className="px-4 py-3 text-xs">
                    <span className="text-destructive font-semibold">{c.originalStatus}</span>
                    <span className="mx-1 text-muted-foreground">→</span>
                    <span className="text-green-600 font-semibold">{c.requestedStatus}</span>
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
                      <span className="text-xs text-muted-foreground italic">Logged in Audit</span>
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

