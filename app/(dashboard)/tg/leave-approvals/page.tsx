"use client";

import { useState } from "react";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { MOCK_LEAVE_REQUESTS } from "@/lib/mock-data";
import { Check, X, FileText, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";

export default function TGLeaveApprovalsPage() {
  const [leaves, setLeaves] = useState(MOCK_LEAVE_REQUESTS.filter((l) => l.role === "STUDENT"));

  const handleAction = (id: string, action: "APPROVE" | "REJECT") => {
    setLeaves(
      leaves.map((l) => {
        if (l.id === id) {
          return {
            ...l,
            status: action === "APPROVE" ? "PENDING_HOD" : "REJECTED",
          };
        }
        return l;
      })
    );

    if (action === "APPROVE") {
      toast.success("Leave approved at Stage 1 (TG)! Forwarded to HOD for final sign-off.");
    } else {
      toast.error("Leave application rejected.");
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Student Leave Approvals"
        description="Stage 1 Verification: Student → TG Review → HOD Final Approval (Section 13.1)"
      />

      <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
        <div className="p-4 border-b">
          <h2 className="text-sm font-semibold">Pending Student Requests in Your Batch</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b bg-muted/40 text-xs font-semibold uppercase text-muted-foreground">
              <tr>
                <th className="px-4 py-3">Student Name</th>
                <th className="px-4 py-3">Leave Type</th>
                <th className="px-4 py-3">Dates &amp; Days</th>
                <th className="px-4 py-3">Reason</th>
                <th className="px-4 py-3">Stage Status</th>
                <th className="px-4 py-3">TG Decision</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {leaves.map((leave) => (
                <tr key={leave.id} className="hover:bg-muted/30 transition">
                  <td className="px-4 py-3 font-semibold text-xs">{leave.applicant}</td>
                  <td className="px-4 py-3 text-xs">{leave.type} LEAVE</td>
                  <td className="px-4 py-3 text-xs">
                    <div>{leave.startDate} to {leave.endDate}</div>
                    <div className="text-muted-foreground">{leave.days} Day(s)</div>
                  </td>
                  <td className="px-4 py-3 text-xs max-w-xs text-muted-foreground">
                    {leave.reason}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={leave.status} />
                  </td>
                  <td className="px-4 py-3">
                    {leave.status === "PENDING_TG" ? (
                      <div className="flex items-center gap-1.5">
                        <Button
                          size="xs"
                          className="bg-green-600 hover:bg-green-700"
                          onClick={() => handleAction(leave.id, "APPROVE")}
                        >
                          <Check className="mr-1 h-3.5 w-3.5" /> Approve &amp; Forward
                        </Button>
                        <Button
                          size="xs"
                          variant="destructive"
                          onClick={() => handleAction(leave.id, "REJECT")}
                        >
                          <X className="mr-1 h-3.5 w-3.5" /> Reject
                        </Button>
                      </div>
                    ) : (
                      <span className="text-xs text-muted-foreground italic">Decision Recorded</span>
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

