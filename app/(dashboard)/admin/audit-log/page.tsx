"use client";

import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { ScrollText, Download } from "lucide-react";

export default function AdminAuditLogPage() {
  const auditLogs = [
    { id: "aud_101", user: "Dr. Suresh Patil (HOD)", action: "APPROVE_LEAVE", entity: "LeaveRequest #fac_lv_2", ip: "192.168.1.10", timestamp: "2026-11-13 11:20:15" },
    { id: "aud_100", user: "Dr. Rajesh Kulkarni (TG)", action: "SUBSTITUTE_ASSIGN", entity: "Substitution #sub_1", ip: "192.168.1.14", timestamp: "2026-11-13 10:45:02" },
    { id: "aud_099", user: "System Administrator", action: "UPDATE_CONFIG", entity: "SystemConfig #sys_01", ip: "127.0.0.1", timestamp: "2026-11-13 09:15:33" },
    { id: "aud_098", user: "Dr. Rajesh Kulkarni (TG)", action: "APPROVE_CORRECTION", entity: "Correction #cor_2", ip: "192.168.1.14", timestamp: "2026-11-12 16:30:40" },
    { id: "aud_097", user: "System Administrator", action: "PROVISION_USER", entity: "User #usr_4", ip: "127.0.0.1", timestamp: "2026-11-12 14:02:11" },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Immutable Administrative Audit Log"
        description="Section 22: Complete traceable history of all managerial decisions, approvals, substitutions, and configurations"
      >
        <Button variant="outline" size="sm" onClick={() => alert("Exporting tamper-proof audit trail...")}>
          <Download className="mr-2 h-4 w-4" /> Export CSV Audit Trail
        </Button>
      </PageHeader>

      <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b bg-muted/40 text-xs font-semibold uppercase text-muted-foreground">
              <tr>
                <th className="px-4 py-3">Timestamp</th>
                <th className="px-4 py-3">Actor / User</th>
                <th className="px-4 py-3">Action Performed</th>
                <th className="px-4 py-3">Target Entity</th>
                <th className="px-4 py-3">IP Address</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {auditLogs.map((log) => (
                <tr key={log.id} className="hover:bg-muted/30 transition">
                  <td className="px-4 py-3 font-mono text-xs text-muted-foreground">{log.timestamp}</td>
                  <td className="px-4 py-3 font-semibold text-xs">{log.user}</td>
                  <td className="px-4 py-3">
                    <span className="font-mono text-[10px] bg-muted px-2 py-0.5 rounded font-bold text-foreground">
                      {log.action}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-primary font-medium">{log.entity}</td>
                  <td className="px-4 py-3 font-mono text-xs text-muted-foreground">{log.ip}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

