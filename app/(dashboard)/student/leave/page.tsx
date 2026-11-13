"use client";

import { useState } from "react";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { MOCK_LEAVE_REQUESTS } from "@/lib/mock-data";
import { Plus, Calendar, FileText, Send, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";

export default function StudentLeavePage() {
  const [showModal, setShowModal] = useState(false);
  const [leaveType, setLeaveType] = useState("SICK");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [reason, setReason] = useState("");
  const [leaves, setLeaves] = useState(MOCK_LEAVE_REQUESTS.filter((l) => l.role === "STUDENT"));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!startDate || !endDate || !reason) {
      toast.error("Please fill all mandatory fields.");
      return;
    }

    const newRequest = {
      id: `lv_${Date.now()}`,
      applicant: "Rahul Sharma",
      role: "STUDENT",
      type: leaveType,
      startDate,
      endDate,
      days: 2,
      reason,
      status: "PENDING_TG",
      appliedAt: new Date().toISOString().split("T")[0],
    };

    setLeaves([newRequest, ...leaves]);
    toast.success("Leave request submitted! Awaiting Teacher Guardian (TG) review.");
    setShowModal(false);
    setReason("");
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Leave Applications"
        description="Multi-stage approval workflow: Student → TG Review → HOD Final Approval"
      >
        <Button onClick={() => setShowModal(true)}>
          <Plus className="mr-2 h-4 w-4" /> Apply for Leave
        </Button>
      </PageHeader>

      {/* Workflow Explainer */}
      <div className="rounded-xl border border-primary/20 bg-primary/5 p-4 flex items-center justify-between text-xs text-muted-foreground">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary font-bold">1</div>
          <span>Student Submits Application</span>
        </div>
        <span>→</span>
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary font-bold">2</div>
          <span>Teacher Guardian (TG) 1st Review</span>
        </div>
        <span>→</span>
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary font-bold">3</div>
          <span>HOD Final Approval</span>
        </div>
      </div>

      {/* Leave Application History Table */}
      <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
        <div className="p-4 border-b">
          <h2 className="text-sm font-semibold">Your Leave Requests</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b bg-muted/40 text-xs font-semibold uppercase text-muted-foreground">
              <tr>
                <th className="px-4 py-3">Leave Type</th>
                <th className="px-4 py-3">Duration & Dates</th>
                <th className="px-4 py-3">Reason</th>
                <th className="px-4 py-3">Applied On</th>
                <th className="px-4 py-3">Workflow Status</th>
                <th className="px-4 py-3">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {leaves.map((leave) => (
                <tr key={leave.id} className="hover:bg-muted/30 transition">
                  <td className="px-4 py-3 font-medium">
                    <div className="flex items-center gap-2">
                      <FileText className="h-4 w-4 text-primary" />
                      <span>{leave.type} LEAVE</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs">
                    <div>{leave.startDate} to {leave.endDate}</div>
                    <div className="text-muted-foreground">{leave.days} Day(s)</div>
                  </td>
                  <td className="px-4 py-3 text-xs max-w-xs truncate text-muted-foreground">
                    {leave.reason}
                  </td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">{leave.appliedAt}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={leave.status} />
                  </td>
                  <td className="px-4 py-3 text-xs">
                    <Button variant="ghost" size="xs" onClick={() => alert(`Details for ${leave.id}`)}>
                      View Timeline
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Apply Leave Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-2xl border bg-card p-6 shadow-xl">
            <h3 className="text-lg font-bold">Apply for Leave</h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              Submit your absence request for academic exemption
            </p>

            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-medium mb-1">Leave Type</label>
                <select
                  value={leaveType}
                  onChange={(e) => setLeaveType(e.target.value)}
                  className="w-full rounded-lg border bg-background px-3 py-2 text-sm"
                >
                  <option value="SICK">Sick Leave (Medical Certificate needed if &gt;2 days)</option>
                  <option value="DUTY">Duty Leave (Representing Institute / Hackathon)</option>
                  <option value="CASUAL">Casual Leave (Family emergency or prior personal event)</option>
                  <option value="OTHER">Other Reason</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium mb-1">Start Date</label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full rounded-lg border bg-background px-3 py-2 text-sm"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">End Date</label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full rounded-lg border bg-background px-3 py-2 text-sm"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">Detailed Reason</label>
                <textarea
                  rows={3}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Provide specific academic, medical, or institute duty justification..."
                  className="w-full rounded-lg border bg-background px-3 py-2 text-sm"
                  required
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t">
                <Button type="button" variant="outline" onClick={() => setShowModal(false)}>
                  Cancel
                </Button>
                <Button type="submit">
                  <Send className="mr-2 h-4 w-4" /> Submit to TG
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

