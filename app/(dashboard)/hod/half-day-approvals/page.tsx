"use client";

import { useState } from "react";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Check, X, Clock } from "lucide-react";
import { toast } from "sonner";

export default function HODHalfDayApprovalsPage() {
  const [requests, setRequests] = useState([
    {
      id: "hd_1",
      faculty: "Prof. Manish Shinde",
      employeeId: "EMP-112",
      date: "2026-11-12",
      checkIn: "08:50 AM",
      exitScan: "01:15 PM (Before 05:00 PM closing)",
      reason: "Urgent medical appointment for family member",
      status: "HALF_DAY_PENDING",
    },
  ]);

  const handleDecision = (id: string, action: "HALF_DAY_APPROVED" | "HALF_DAY_REJECTED") => {
    setRequests(
      requests.map((r) => (r.id === id ? { ...r, status: action } : r))
    );
    if (action === "HALF_DAY_APPROVED") {
      toast.success("Faculty early departure sanctioned as Approved Half-Day.");
    } else {
      toast.error("Early departure request rejected.");
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Faculty Half-Day &amp; Early Departure Approvals"
        description="Section 9.1: Automatic detection when a faculty member scans the Faculty Room QR before the 05:00 PM closing time"
      />

      <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b bg-muted/40 text-xs font-semibold uppercase text-muted-foreground">
              <tr>
                <th className="px-4 py-3">Faculty Member</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Arrival &amp; Exit Timestamps</th>
                <th className="px-4 py-3">Stated Reason</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">HOD Decision</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {requests.map((r) => (
                <tr key={r.id} className="hover:bg-muted/30 transition">
                  <td className="px-4 py-3 font-semibold text-xs">
                    <div>{r.faculty}</div>
                    <div className="text-muted-foreground font-mono">{r.employeeId}</div>
                  </td>
                  <td className="px-4 py-3 text-xs">{r.date}</td>
                  <td className="px-4 py-3 text-xs">
                    <div>Arrival: {r.checkIn}</div>
                    <div className="text-primary font-medium">{r.exitScan}</div>
                  </td>
                  <td className="px-4 py-3 text-xs max-w-sm text-muted-foreground">
                    {r.reason}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={r.status} />
                  </td>
                  <td className="px-4 py-3">
                    {r.status === "HALF_DAY_PENDING" ? (
                      <div className="flex items-center gap-1.5">
                        <Button
                          size="xs"
                          className="bg-green-600 hover:bg-green-700"
                          onClick={() => handleDecision(r.id, "HALF_DAY_APPROVED")}
                        >
                          <Check className="mr-1 h-3.5 w-3.5" /> Approve Half-Day
                        </Button>
                        <Button
                          size="xs"
                          variant="destructive"
                          onClick={() => handleDecision(r.id, "HALF_DAY_REJECTED")}
                        >
                          <X className="mr-1 h-3.5 w-3.5" /> Reject
                        </Button>
                      </div>
                    ) : (
                      <span className="text-xs text-muted-foreground italic">Decision Finalized</span>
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

