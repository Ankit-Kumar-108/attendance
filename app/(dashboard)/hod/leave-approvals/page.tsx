"use client";

import { useState } from "react";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Check, X, ShieldCheck } from "lucide-react";
import { toast } from "sonner";

export default function HODLeaveApprovalsPage() {
  const [requests, setRequests] = useState([
    {
      id: "hl_1",
      applicant: "Prof. Anjali Verma",
      role: "FACULTY",
      type: "CASUAL",
      dates: "2026-11-20 to 2026-11-20 (1 Day)",
      reason: "Personal family commitment in hometown",
      stage: "Direct HOD Review (Section 13.2)",
      status: "PENDING_HOD",
    },
    {
      id: "hl_2",
      applicant: "Rahul Sharma (TE-A)",
      role: "STUDENT",
      type: "SICK",
      dates: "2026-11-15 to 2026-11-17 (3 Days)",
      reason: "Viral fever; recommended for approval by Dr. Rajesh Kulkarni (TG)",
      stage: "Stage 2 Final HOD Sign-off (Section 13.1)",
      status: "PENDING_HOD",
    },
  ]);

  const handleDecision = (id: string, action: "APPROVE" | "REJECT") => {
    setRequests(
      requests.map((r) =>
        r.id === id ? { ...r, status: action === "APPROVE" ? "APPROVED" : "REJECTED" } : r
      )
    );
    if (action === "APPROVE") {
      toast.success("Leave finalized and approved by HOD! Attendance denominator adjusted.");
    } else {
      toast.error("Leave request formally rejected by HOD.");
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Leave Approvals &amp; Final Sign-Off"
        description="Section 13: Final departmental authority for faculty leave (direct) and student leave (stage 2 after TG approval)"
      />

      <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b bg-muted/40 text-xs font-semibold uppercase text-muted-foreground">
              <tr>
                <th className="px-4 py-3">Applicant &amp; Role</th>
                <th className="px-4 py-3">Leave Category</th>
                <th className="px-4 py-3">Dates &amp; Duration</th>
                <th className="px-4 py-3">Reason &amp; Stage Note</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">HOD Executive Decision</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {requests.map((r) => (
                <tr key={r.id} className="hover:bg-muted/30 transition">
                  <td className="px-4 py-3 font-semibold text-xs">
                    <div>{r.applicant}</div>
                    <div className="text-[10px] text-muted-foreground uppercase">{r.role}</div>
                  </td>
                  <td className="px-4 py-3 text-xs">{r.type} LEAVE</td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">{r.dates}</td>
                  <td className="px-4 py-3 text-xs max-w-sm text-muted-foreground">
                    <div>{r.reason}</div>
                    <div className="text-[10px] text-primary mt-0.5">{r.stage}</div>
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={r.status} />
                  </td>
                  <td className="px-4 py-3">
                    {r.status === "PENDING_HOD" ? (
                      <div className="flex items-center gap-1.5">
                        <Button
                          size="xs"
                          className="bg-green-600 hover:bg-green-700"
                          onClick={() => handleDecision(r.id, "APPROVE")}
                        >
                          <Check className="mr-1 h-3.5 w-3.5" /> Final Approve
                        </Button>
                        <Button
                          size="xs"
                          variant="destructive"
                          onClick={() => handleDecision(r.id, "REJECT")}
                        >
                          <X className="mr-1 h-3.5 w-3.5" /> Reject
                        </Button>
                      </div>
                    ) : (
                      <span className="text-xs text-muted-foreground italic">Executive Decision Logged</span>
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

