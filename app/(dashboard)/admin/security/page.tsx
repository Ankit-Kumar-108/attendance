"use client";

import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { MOCK_SECURITY_FLAGS } from "@/lib/mock-data";
import { ShieldAlert, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";

export default function AdminSecurityPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Technical Security Audit &amp; Hardware Logs"
        description="Section 16.5 &amp; 16.6: Cryptographic nonce replay attacks, unregistered BLE clients, and QR tampering defense"
      />

      <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b bg-muted/40 text-xs font-semibold uppercase text-muted-foreground">
              <tr>
                <th className="px-4 py-3">Timestamp</th>
                <th className="px-4 py-3">Severity</th>
                <th className="px-4 py-3">Security Event</th>
                <th className="px-4 py-3">Detailed Payload Diagnostic</th>
                <th className="px-4 py-3">Resolution State</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {MOCK_SECURITY_FLAGS.map((s) => (
                <tr key={s.id} className="hover:bg-muted/30 transition">
                  <td className="px-4 py-3 font-mono text-xs text-muted-foreground">{s.timestamp}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      s.severity === "HIGH" ? "bg-red-100 text-red-800" : "bg-amber-100 text-amber-800"
                    }`}>
                      {s.severity}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-semibold text-xs">{s.event}</td>
                  <td className="px-4 py-3 text-xs max-w-sm text-muted-foreground font-mono">{s.description}</td>
                  <td className="px-4 py-3 text-xs">
                    {s.resolved ? (
                      <span className="text-green-600 font-medium flex items-center gap-1">
                        <CheckCircle2 className="h-3.5 w-3.5" /> Audited &amp; Closed
                      </span>
                    ) : (
                      <span className="text-red-600 font-bold">Investigation Underway</span>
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

