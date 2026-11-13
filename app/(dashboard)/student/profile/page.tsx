"use client";

import { useState } from "react";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { MOCK_USERS } from "@/lib/mock-data";
import { Smartphone, Shield, KeyRound, RefreshCw, CheckCircle2, AlertTriangle } from "lucide-react";
import { toast } from "sonner";

export default function StudentProfilePage() {
  const user = MOCK_USERS.student;
  const [showReplacementModal, setShowReplacementModal] = useState(false);
  const [reason, setReason] = useState("");

  const handleDeviceReplacement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reason) {
      toast.error("Please provide a reason for device replacement");
      return;
    }
    toast.success("Device replacement workflow initiated. Awaiting TG verification & HOD approval.");
    setShowReplacementModal(false);
    setReason("");
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Student Profile &amp; Device Binding"
        description="View your registered credentials and cryptographic attendance device status"
      />

      <div className="grid gap-6 md:grid-cols-2">
        {/* Personal Details Card */}
        <div className="rounded-xl border bg-card p-6 shadow-sm space-y-4">
          <h2 className="text-base font-semibold">Academic Information</h2>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between border-b pb-2">
              <span className="text-muted-foreground">Full Name</span>
              <span className="font-medium">{user.name}</span>
            </div>
            <div className="flex justify-between border-b pb-2">
              <span className="text-muted-foreground">Enrollment Number</span>
              <span className="font-mono font-medium">{user.enrollmentNo}</span>
            </div>
            <div className="flex justify-between border-b pb-2">
              <span className="text-muted-foreground">Email Address</span>
              <span className="font-medium">{user.email}</span>
            </div>
            <div className="flex justify-between border-b pb-2">
              <span className="text-muted-foreground">Department</span>
              <span className="font-medium">{user.department}</span>
            </div>
            <div className="flex justify-between border-b pb-2">
              <span className="text-muted-foreground">Academic Year</span>
              <span className="font-medium">{user.academicYear}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Assigned Batch</span>
              <span className="font-medium">{user.batch}</span>
            </div>
          </div>
        </div>

        {/* Registered Attendance Device (Section 16.1) */}
        <div className="rounded-xl border bg-card p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold">Registered Attendance Device</h2>
            <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-2 py-0.5 text-xs font-semibold text-green-800 dark:bg-green-950/40 dark:text-green-300">
              <CheckCircle2 className="h-3.5 w-3.5" /> 1 Device Active
            </span>
          </div>

          <div className="rounded-lg border p-4 bg-muted/20 space-y-3">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Smartphone className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-sm font-semibold">Apple iPhone 15 Pro</h3>
                <p className="text-xs text-muted-foreground font-mono">Bound: 2026-08-10 • iOS 18.2</p>
              </div>
            </div>

            <div className="space-y-1.5 text-xs text-muted-foreground border-t pt-3">
              <div className="flex items-center gap-1.5 text-foreground font-medium">
                <KeyRound className="h-3.5 w-3.5 text-primary" />
                <span>Asymmetric Public Key:</span>
              </div>
              <p className="font-mono text-[11px] truncate bg-muted p-1.5 rounded">
                pk_secp256r1_04e76a91c33b28f74a00bc913508de1209ff82
              </p>
              <div className="flex items-center gap-1 text-[11px] text-green-600 pt-1">
                <Shield className="h-3.5 w-3.5" />
                <span>Protected by Apple Secure Enclave &amp; Hardware Keystore</span>
              </div>
            </div>
          </div>

          <div className="pt-2">
            <Button
              variant="outline"
              size="sm"
              className="w-full"
              onClick={() => setShowReplacementModal(true)}
            >
              <RefreshCw className="mr-2 h-4 w-4" /> Request Device Replacement
            </Button>
            <p className="text-[11px] text-muted-foreground mt-1 text-center">
              Requires TG Verification &amp; HOD Final Approval
            </p>
          </div>
        </div>
      </div>

      {/* Device Replacement Modal */}
      {showReplacementModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl border bg-card p-6 shadow-xl">
            <div className="flex items-center gap-2 text-destructive font-bold text-base mb-2">
              <AlertTriangle className="h-5 w-5" />
              <span>Device Replacement Request</span>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed mb-4">
              Per Section 16.2 &amp; 16.3 of the Technical Specification, initiating device replacement will place your existing device in a pending-revocation state. Your Teacher Guardian and HOD must verify your physical identity before new cryptographic keys can be activated.
            </p>

            <form onSubmit={handleDeviceReplacement} className="space-y-4">
              <div>
                <label className="block text-xs font-medium mb-1">Reason for Replacement</label>
                <select
                  className="w-full rounded-lg border bg-background px-3 py-2 text-sm"
                  defaultValue="LOST"
                >
                  <option value="LOST">Phone Lost or Stolen (Immediate temporary block)</option>
                  <option value="UPGRADE">Purchased New Phone</option>
                  <option value="DAMAGED">Hardware Screen/Bluetooth Damaged</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">Detailed Explanation</label>
                <textarea
                  rows={3}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Describe what occurred with your existing device..."
                  className="w-full rounded-lg border bg-background px-3 py-2 text-sm"
                  required
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t">
                <Button type="button" variant="outline" onClick={() => setShowReplacementModal(false)}>
                  Cancel
                </Button>
                <Button type="submit" variant="destructive">
                  Submit Replacement Request
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

