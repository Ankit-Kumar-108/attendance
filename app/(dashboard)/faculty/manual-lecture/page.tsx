"use client";

import { useState } from "react";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { AlertTriangle, Send } from "lucide-react";
import { toast } from "sonner";

export default function FacultyManualLecturePage() {
  const [subject, setSubject] = useState("Computer Networks (CS302)");
  const [year, setYear] = useState("TE-A");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [startTime, setStartTime] = useState("09:00");
  const [endTime, setEndTime] = useState("10:00");
  const [reason, setReason] = useState("");

  const [history, setHistory] = useState([
    {
      id: "man_1",
      date: "2026-11-04",
      subject: "CN Laboratory (CS302P)",
      time: "01:00 PM - 03:00 PM",
      year: "TE-A",
      reason: "Classroom 301 QR code poster damaged during maintenance paint work",
      status: "APPROVED",
      reviewedBy: "Dr. Rajesh Kulkarni (TG)",
    },
  ]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reason) {
      toast.error("Please explain why physical QR scanning could not be performed.");
      return;
    }

    const newRecord = {
      id: `man_${Date.now()}`,
      date,
      subject,
      time: `${startTime} - ${endTime}`,
      year,
      reason,
      status: "PENDING_TG",
      reviewedBy: "Pending TG Review",
    };

    setHistory([newRecord, ...history]);
    toast.success("Manual override logged! Section 10.8: Marked 'Manual Override / Pending TG Approval'.");
    setReason("");
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Manual Lecture Override Fallback"
        description="Section 10.8 Fallback: Use only when classroom QR is damaged or camera hardware is inoperable."
      />

      <div className="rounded-xl border border-amber-300 bg-amber-50 dark:bg-amber-950/20 dark:border-amber-800 p-4 flex items-start gap-3 text-xs">
        <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="font-semibold text-amber-900 dark:text-amber-200">
            Mandatory Specification Compliance (Section 10.8)
          </p>
          <p className="text-amber-800 dark:text-amber-300 leading-relaxed">
            Manual lecture logging is audited. The record will be permanently flagged as <code>Manual Override</code> in the departmental teaching register and requires explicit Teacher Guardian approval before becoming canonical.
          </p>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Form */}
        <div className="rounded-xl border bg-card p-6 shadow-sm">
          <h2 className="text-base font-semibold mb-4">Submit Manual Lecture Entry</h2>
          <form onSubmit={handleSubmit} className="space-y-4 text-sm">
            <div>
              <label className="block text-xs font-medium mb-1">Subject</label>
              <select
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full rounded-lg border bg-background px-3 py-2 text-sm"
              >
                <option value="Computer Networks (CS302)">Computer Networks (CS302)</option>
                <option value="CN Laboratory (CS302P)">CN Laboratory (CS302P)</option>
                <option value="Cybersecurity (CS402)">Cybersecurity &amp; Cryptography (CS402)</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium mb-1">Class / Academic Year</label>
                <input
                  type="text"
                  value={year}
                  onChange={(e) => setYear(e.target.value)}
                  className="w-full rounded-lg border bg-background px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Date</label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full rounded-lg border bg-background px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium mb-1">Start Time</label>
                <input
                  type="time"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="w-full rounded-lg border bg-background px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">End Time</label>
                <input
                  type="time"
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  className="w-full rounded-lg border bg-background px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium mb-1">Mandatory Technical Justification</label>
              <textarea
                rows={3}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Explain why QR scanning failed (e.g. classroom poster torn, phone camera broken, emergency room change)..."
                className="w-full rounded-lg border bg-background px-3 py-2 text-sm"
                required
              />
            </div>

            <Button type="submit" className="w-full">
              <Send className="mr-2 h-4 w-4" /> Submit for TG Audit
            </Button>
          </form>
        </div>

        {/* History */}
        <div className="rounded-xl border bg-card p-6 shadow-sm space-y-4">
          <h2 className="text-base font-semibold">Override Audit History</h2>
          <div className="space-y-3">
            {history.map((item) => (
              <div key={item.id} className="rounded-lg border p-3 bg-muted/20 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-xs">{item.subject}</span>
                  <StatusBadge status={item.status} />
                </div>
                <div className="text-xs text-muted-foreground flex justify-between">
                  <span>{item.date} • {item.time}</span>
                  <span>{item.year}</span>
                </div>
                <p className="text-[11px] text-muted-foreground italic border-t pt-2">
                  &ldquo;{item.reason}&rdquo;
                </p>
                <div className="text-[10px] text-muted-foreground text-right font-medium">
                  {item.reviewedBy}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

