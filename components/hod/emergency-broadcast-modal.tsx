"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Megaphone, AlertTriangle, Send, X, BellRing, Sparkles } from "lucide-react";
import { toast } from "sonner";

interface EmergencyBroadcastModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function EmergencyBroadcastModal({ isOpen, onClose }: EmergencyBroadcastModalProps) {
  const [broadcastTitle, setBroadcastTitle] = useState("Urgent: Heavy Rainfall - Lectures Suspended Today");
  const [targetAudience, setTargetAudience] = useState<"ALL" | "STUDENTS" | "FACULTY">("ALL");
  const [severity, setSeverity] = useState<"CRITICAL" | "HIGH" | "INFO">("CRITICAL");
  const [broadcastMessage, setBroadcastMessage] = useState(
    "Due to extreme waterlogging, all academic classes and laboratory slots for today (Nov 13) are suspended by order of the Principal. All attendance slots will be exempted from the attendance calculation denominator."
  );

  if (!isOpen) return null;

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success(
      `Emergency Broadcast "${broadcastTitle}" dispatched immediately to all ${targetAudience} dashboards & push channels!`
    );
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg rounded-2xl border-2 border-destructive/40 bg-card p-6 shadow-2xl space-y-5">
        <div className="flex items-center justify-between border-b pb-3">
          <div className="flex items-center gap-2 text-destructive">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-destructive/10">
              <Megaphone className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-foreground">Department-Wide Emergency Broadcast</h2>
              <p className="text-xs text-muted-foreground">Instant push to Student, Faculty &amp; Parent portals</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground transition"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSend} className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold uppercase text-muted-foreground mb-1">
              Broadcast Title / Subject
            </label>
            <input
              type="text"
              value={broadcastTitle}
              onChange={(e) => setBroadcastTitle(e.target.value)}
              className="w-full rounded-lg border bg-background px-3 py-2 text-xs font-bold text-foreground"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold uppercase text-muted-foreground mb-1">Target Audience</label>
              <select
                value={targetAudience}
                onChange={(e) => setTargetAudience(e.target.value as "ALL" | "STUDENTS" | "FACULTY")}
                className="w-full rounded-lg border bg-background px-3 py-2 text-xs font-medium"
              >
                <option value="ALL">All (Students, Faculty &amp; Parents)</option>
                <option value="STUDENTS">Students Only</option>
                <option value="FACULTY">Faculty Only</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold uppercase text-muted-foreground mb-1">Alert Severity</label>
              <select
                value={severity}
                onChange={(e) => setSeverity(e.target.value as "CRITICAL" | "HIGH" | "INFO")}
                className="w-full rounded-lg border bg-background px-3 py-2 text-xs font-medium"
              >
                <option value="CRITICAL">Critical (Red Banner Override)</option>
                <option value="HIGH">High (Urgent Notification)</option>
                <option value="INFO">Information (Standard Notice)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block font-semibold uppercase text-muted-foreground mb-1">
              Broadcast Message Content
            </label>
            <textarea
              rows={4}
              value={broadcastMessage}
              onChange={(e) => setBroadcastMessage(e.target.value)}
              className="w-full rounded-lg border bg-background p-3 text-xs leading-relaxed"
              required
            />
          </div>

          <div className="rounded-xl border border-destructive/20 bg-destructive/5 p-3 text-[11px] text-destructive flex items-start gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>
              This will immediately trigger push notifications, sound an alert badge, and show an unmissable top banner across all active web sessions.
            </span>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" size="sm" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" variant="destructive" size="sm">
              <Send className="mr-1.5 h-3.5 w-3.5" /> Transmit Emergency Broadcast
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
