"use client";

import { useState } from "react";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Plus, FileText, Send } from "lucide-react";
import { toast } from "sonner";

export default function FacultyLeavePage() {
  const [showModal, setShowModal] = useState(false);
  const [leaveType, setLeaveType] = useState("CASUAL");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [reason, setReason] = useState("");
  const [leaves, setLeaves] = useState([
    {
      id: "fac_lv_1",
      type: "CASUAL",
      startDate: "2026-11-20",
      endDate: "2026-11-20",
      days: 1,
      reason: "Personal family commitment in hometown",
      status: "PENDING_HOD",
      appliedAt: "2026-11-13",
    },
    {
      id: "fac_lv_2",
      type: "DUTY",
      startDate: "2026-10-15",
      endDate: "2026-10-16",
      days: 2,
      reason: "Presented research paper at IEEE International Conference on Cloud Security",
      status: "APPROVED",
      appliedAt: "2026-10-08",
    },
  ]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!startDate || !endDate || !reason) {
      toast.error("Please fill all mandatory fields.");
      return;
    }

    const newLeave = {
      id: `fac_lv_${Date.now()}`,
      type: leaveType,
      startDate,
      endDate,
      days: 1,
      reason,
      status: "PENDING_HOD",
      appliedAt: new Date().toISOString().split("T")[0],
    };

    setLeaves([newLeave, ...leaves]);
    toast.success("Leave application submitted directly to Head of Department (HOD)!");
    setShowModal(false);
    setReason("");
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Faculty Leave Management"
        description="Section 13.2 Approval Workflow: Faculty → Direct HOD Review &amp; Decision"
      >
        <Button onClick={() => setShowModal(true)}>
          <Plus className="mr-2 h-4 w-4" /> Apply for Leave
        </Button>
      </PageHeader>

      <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
        <div className="p-4 border-b">
          <h2 className="text-sm font-semibold">Your Leave Records</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b bg-muted/40 text-xs font-semibold uppercase text-muted-foreground">
              <tr>
                <th className="px-4 py-3">Leave Type</th>
                <th className="px-4 py-3">Dates &amp; Duration</th>
                <th className="px-4 py-3">Reason</th>
                <th className="px-4 py-3">Submitted On</th>
                <th className="px-4 py-3">Status</th>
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
                  <td className="px-4 py-3 text-xs max-w-sm text-muted-foreground">
                    {leave.reason}
                  </td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">{leave.appliedAt}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={leave.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-2xl border bg-card p-6 shadow-xl">
            <h3 className="text-lg font-bold">Faculty Leave Application</h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              Submit to Head of Department (HOD)
            </p>

            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-medium mb-1">Leave Category</label>
                <select
                  value={leaveType}
                  onChange={(e) => setLeaveType(e.target.value)}
                  className="w-full rounded-lg border bg-background px-3 py-2 text-sm"
                >
                  <option value="CASUAL">Casual Leave (CL)</option>
                  <option value="DUTY">Duty Leave (DL - University exam / Conference)</option>
                  <option value="EARNED">Earned Leave (EL)</option>
                  <option value="SICK">Medical / Sick Leave</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium mb-1">From Date</label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full rounded-lg border bg-background px-3 py-2 text-sm"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">To Date</label>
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
                <label className="block text-xs font-medium mb-1">Reason &amp; Lecture Coverage Arrangement</label>
                <textarea
                  rows={3}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Detail the reason and any substitute faculty nominated for your scheduled slots..."
                  className="w-full rounded-lg border bg-background px-3 py-2 text-sm"
                  required
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t">
                <Button type="button" variant="outline" onClick={() => setShowModal(false)}>
                  Cancel
                </Button>
                <Button type="submit">
                  <Send className="mr-2 h-4 w-4" /> Submit to HOD
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

