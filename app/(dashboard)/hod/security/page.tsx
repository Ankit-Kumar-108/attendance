"use client";

import { useState } from "react";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { MOCK_SECURITY_FLAGS } from "@/lib/mock-data";
import { ShieldAlert, CheckCircle2, AlertTriangle } from "lucide-react";
import { toast } from "sonner";

export default function HODSecurityFlagsPage() {
  const [flags, setFlags] = useState(MOCK_SECURITY_FLAGS);

  const handleResolve = (id: string) => {
    setFlags(flags.map((f) => (f.id === id ? { ...f, resolved: true } : f)));
    toast.success("Security flag marked as investigated and resolved.");
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Anti-Proxy &amp; Hardware Security Audits"
        description="Section 16.6: Suspicious activity, cryptographic replay alerts, and unauthorized classroom scans"
      />

      <div className="rounded-xl border border-destructive/20 bg-destructive/5 p-4 text-xs text-muted-foreground space-y-1">
        <div className="flex items-center gap-1.5 font-semibold text-destructive">
          <ShieldAlert className="h-4 w-4" />
          <span>Section 16.6 Specification Requirement:</span>
        </div>
        <p>
          The system flags suspicious transactions and escalates repeated anomalies to HOD. Per institutional specification, student accounts must not be automatically suspended solely on the basis of a single proxy alert.
        </p>
      </div>

      <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b bg-muted/40 text-xs font-semibold uppercase text-muted-foreground">
              <tr>
                <th className="px-4 py-3">Timestamp</th>
                <th className="px-4 py-3">Severity</th>
                <th className="px-4 py-3">Flagged Event</th>
                <th className="px-4 py-3">Diagnostic Description</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {flags.map((f) => (
                <tr key={f.id} className="hover:bg-muted/30 transition">
                  <td className="px-4 py-3 font-mono text-xs text-muted-foreground">{f.timestamp}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      f.severity === "HIGH" ? "bg-red-100 text-red-800" : "bg-amber-100 text-amber-800"
                    }`}>
                      {f.severity}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-semibold text-xs">{f.event}</td>
                  <td className="px-4 py-3 text-xs max-w-sm text-muted-foreground">{f.description}</td>
                  <td className="px-4 py-3 text-xs">
                    {f.resolved ? (
                      <span className="text-green-600 font-medium flex items-center gap-1">
                        <CheckCircle2 className="h-3.5 w-3.5" /> Resolved
                      </span>
                    ) : (
                      <span className="text-red-600 font-medium flex items-center gap-1">
                        <AlertTriangle className="h-3.5 w-3.5" /> Investigation Required
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    {!f.resolved && (
                      <Button size="xs" variant="outline" onClick={() => handleResolve(f.id)}>
                        Mark Resolved
                      </Button>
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

