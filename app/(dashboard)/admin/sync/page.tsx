"use client";

import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { Button } from "@/components/ui/button";
import { RefreshCw, HardDrive, CheckCircle2, Database, ShieldCheck } from "lucide-react";
import { toast } from "sonner";

export default function AdminSyncMonitorPage() {
  const syncBatches = [
    { id: "sync_081", time: "12:45 PM", events: 42, duration: "180ms", status: "SUCCESS", retryCount: 0, ack: "ACK_PG_COMMIT_20261113_081" },
    { id: "sync_080", time: "11:45 AM", events: 18, duration: "95ms", status: "SUCCESS", retryCount: 0, ack: "ACK_PG_COMMIT_20261113_080" },
    { id: "sync_079", time: "10:45 AM", events: 88, duration: "320ms", status: "SUCCESS", retryCount: 0, ack: "ACK_PG_COMMIT_20261113_079" },
    { id: "sync_078", time: "09:45 AM", events: 140, duration: "480ms", status: "SUCCESS", retryCount: 0, ack: "ACK_PG_COMMIT_20261113_078" },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Edge-to-Cloud Synchronization Monitor"
        description="Section 7.4 &amp; 21.3: Durable SQLite WAL outbox on Lab PC synchronizing idempotently with Cloud PostgreSQL"
      >
        <Button size="sm" onClick={() => toast.success("Triggered Edge Daemon sync flush! Zero pending transactions.")}>
          <RefreshCw className="mr-2 h-4 w-4" /> Force Sync Flush
        </Button>
      </PageHeader>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Edge Daemon Status"
          value="Healthy (WAL)"
          description="Lab PC SQLite Store"
          icon={HardDrive}
        />
        <StatCard
          title="Pending Ingestion Queue"
          value="0 Events"
          description="All local records reconciled"
          icon={CheckCircle2}
        />
        <StatCard
          title="Canonical Cloud Store"
          value="PostgreSQL 16"
          description="India Region Managed PG"
          icon={Database}
        />
        <StatCard
          title="Idempotency Protection"
          value="100% Unique"
          description="Zero duplicate daily rows"
          icon={ShieldCheck}
        />
      </div>

      <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
        <div className="p-4 border-b">
          <h2 className="text-sm font-semibold">Recent Edge Ingestion Synchronization Batches</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b bg-muted/40 text-xs font-semibold uppercase text-muted-foreground">
              <tr>
                <th className="px-4 py-3">Batch ID &amp; Timestamp</th>
                <th className="px-4 py-3">Events Ingested</th>
                <th className="px-4 py-3">Sync Latency</th>
                <th className="px-4 py-3">Idempotent Cloud ACK Token</th>
                <th className="px-4 py-3">Retries</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {syncBatches.map((b) => (
                <tr key={b.id} className="hover:bg-muted/30 transition">
                  <td className="px-4 py-3 font-semibold text-xs font-mono">
                    <div>{b.id}</div>
                    <div className="text-[10px] text-muted-foreground">{b.time}</div>
                  </td>
                  <td className="px-4 py-3 text-xs font-semibold">{b.events} Transactions</td>
                  <td className="px-4 py-3 text-xs font-mono text-muted-foreground">{b.duration}</td>
                  <td className="px-4 py-3 text-xs font-mono text-[10px] text-primary">{b.ack}</td>
                  <td className="px-4 py-3 text-xs font-mono">{b.retryCount}</td>
                  <td className="px-4 py-3">
                    <span className="rounded bg-green-100 text-green-800 px-2 py-0.5 text-[10px] font-bold">
                      {b.status}
                    </span>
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

