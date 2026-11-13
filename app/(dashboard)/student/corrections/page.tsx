"use client";

import { useState } from "react";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { MOCK_CORRECTIONS } from "@/lib/mock-data";
import { Plus, AlertCircle, FileEdit, Send } from "lucide-react";
import { toast } from "sonner";

export default function StudentCorrectionsPage() {
  const [showModal, setShowModal] = useState(false);
  const [targetDate, setTargetDate] = useState("");
  const [currentStatus, setCurrentStatus] = useState("ABSENT");
  const [requestedStatus, setRequestedStatus] = useState("PRESENT");
  const [reason, setReason] = useState("");
  const [corrections, setCorrections] = useState(MOCK_CORRECTIONS);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetDate || !reason) {
      toast.error("Please fill all required fields.");
      return;
    }

    const newCorrection = {
      id: `cor_${Date.now()}`,
      studentName: "Rahul Sharma",
      enrollmentNo: "EN2024COMP042",
      date: targetDate,
      originalStatus: currentStatus,
      requestedStatus,
      reason,
      status: "PENDING",
      appliedAt: new Date().toISOString().split("T")[0],
    };

    setCorrections([newCorrection, ...corrections]);
    toast.success("Correction request submitted for Teacher Guardian review.");
    setShowModal(false);
    setReason("");
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Attendance Correction Requests"
        description="Submit correction appeals within the mandated 24-hour window with verified justification"
      >
        <Button onClick={() => setShowModal(true)}>
          <Plus className="mr-2 h-4 w-4" /> Request Correction
        </Button>
      </PageHeader>

      {/* 24-Hour Immutable Event Policy Banner */}
      <div className="rounded-xl border border-amber-300 bg-amber-50 dark:bg-amber-950/20 dark:border-amber-800 p-4 flex items-start gap-3 text-xs">
        <AlertCircle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="font-semibold text-amber-900 dark:text-amber-200">
            Important Specification Rule: 24-Hour Submission Window &amp; Immutable Hardware Logs
          </p>
          <p className="text-amber-800 dark:text-amber-300 leading-relaxed">
            Attendance correction requests must be submitted within 24 hours of the disputed date. In accordance with Section 14.3 of the Technical Specification, original hardware attendance events in SQLite &amp; Cloud PostgreSQL are strictly immutable. Approved corrections are appended as linked audit records.
          </p>
        </div>
      </div>

      {/* Table */}
      <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
        <div className="p-4 border-b">
          <h2 className="text-sm font-semibold">Your Correction Requests</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b bg-muted/40 text-xs font-semibold uppercase text-muted-foreground">
              <tr>
                <th className="px-4 py-3">Disputed Date</th>
                <th className="px-4 py-3">Original Status</th>
                <th className="px-4 py-3">Requested Status</th>
                <th className="px-4 py-3">Justification Reason</th>
                <th className="px-4 py-3">Submitted On</th>
                <th className="px-4 py-3">Review Status</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {corrections.map((corr) => (
                <tr key={corr.id} className="hover:bg-muted/30 transition">
                  <td className="px-4 py-3 font-medium text-xs">{corr.date}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={corr.originalStatus} />
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={corr.requestedStatus} />
                  </td>
                  <td className="px-4 py-3 text-xs max-w-sm text-muted-foreground">
                    {corr.reason}
                  </td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">{corr.appliedAt}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={corr.status} />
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
            <h3 className="text-lg font-bold">Request Attendance Correction</h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              Submit your dispute for Teacher Guardian review (must be within 24h)
            </p>

            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-medium mb-1">Target Disputed Date</label>
                <input
                  type="date"
                  value={targetDate}
                  onChange={(e) => setTargetDate(e.target.value)}
                  className="w-full rounded-lg border bg-background px-3 py-2 text-sm"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium mb-1">Current Recorded Status</label>
                  <select
                    value={currentStatus}
                    onChange={(e) => setCurrentStatus(e.target.value)}
                    className="w-full rounded-lg border bg-background px-3 py-2 text-sm"
                  >
                    <option value="ABSENT">ABSENT</option>
                    <option value="LATE">LATE</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Requested Correction</label>
                  <select
                    value={requestedStatus}
                    onChange={(e) => setRequestedStatus(e.target.value)}
                    className="w-full rounded-lg border bg-background px-3 py-2 text-sm"
                  >
                    <option value="PRESENT">PRESENT (On-Time)</option>
                    <option value="EXEMPTED">EXEMPTED</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">Detailed Explanation &amp; Hardware Context</label>
                <textarea
                  rows={3}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Explain why the BLE challenge or scan failed (e.g. Lab PC offline, Bluetooth connection error, verified by TG in-person)..."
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

