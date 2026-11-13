"use client";

import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { HardDrive, Download, RefreshCw, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";

export default function AdminBackupsPage() {
  const backups = [
    { id: "bk_101", target: "PostgreSQL Cloud Canonical", timestamp: "2026-11-13 04:00 AM", size: "48.2 MB", type: "AUTOMATED_DAILY", retention: "30 Days", status: "VERIFIED" },
    { id: "bk_100", target: "Lab PC Edge SQLite Snapshot", timestamp: "2026-11-13 03:30 AM", size: "12.6 MB", type: "EDGE_LOCAL_WAL", retention: "7 Days", status: "VERIFIED" },
    { id: "bk_099", target: "PostgreSQL Cloud Canonical", timestamp: "2026-11-12 04:00 AM", size: "47.8 MB", type: "AUTOMATED_DAILY", retention: "30 Days", status: "VERIFIED" },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Backup, Recovery &amp; Data Retention"
        description="Section 25: Point-in-time recovery for canonical PostgreSQL and local department SQLite backups with disaster recovery protocols"
      >
        <Button size="sm" onClick={() => toast.success("Created on-demand automated backup snapshot!")}>
          <RefreshCw className="mr-2 h-4 w-4" /> Create Snapshot Now
        </Button>
      </PageHeader>

      <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b bg-muted/40 text-xs font-semibold uppercase text-muted-foreground">
              <tr>
                <th className="px-4 py-3">Database Target</th>
                <th className="px-4 py-3">Snapshot Timestamp</th>
                <th className="px-4 py-3">Size</th>
                <th className="px-4 py-3">Retention Schedule</th>
                <th className="px-4 py-3">Verification Integrity</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {backups.map((b) => (
                <tr key={b.id} className="hover:bg-muted/30 transition">
                  <td className="px-4 py-3 font-semibold text-xs">
                    <div className="flex items-center gap-2">
                      <HardDrive className="h-4 w-4 text-primary" />
                      <span>{b.target}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-muted-foreground">{b.timestamp}</td>
                  <td className="px-4 py-3 font-mono text-xs">{b.size}</td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">{b.retention}</td>
                  <td className="px-4 py-3 text-xs">
                    <span className="text-green-600 font-medium flex items-center gap-1">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Checksum Verified
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <Button
                      size="xs"
                      variant="outline"
                      onClick={() => toast.success(`Downloading encrypted dump ${b.id}`)}
                    >
                      <Download className="h-3 w-3 mr-1" /> Download Dump
                    </Button>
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

