"use client";

import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Cog, CheckCircle2, Server, Save } from "lucide-react";
import { toast } from "sonner";

export default function AdminSystemConfigPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="System Infrastructure Configuration"
        description="Core technical parameters: JWT expiration, serial baud rates, BullMQ worker concurrency, and logging levels"
      />

      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-xl border bg-card p-6 shadow-sm space-y-4">
          <h2 className="text-base font-semibold">Security &amp; Token Parameters</h2>
          <div className="space-y-3 text-sm">
            <div>
              <label className="block text-xs font-medium mb-1">JWT Access Token Expiry</label>
              <input
                type="text"
                defaultValue="24 Hours"
                className="w-full rounded-lg border bg-background px-3 py-2 text-sm font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Argon2id Memory Cost (KiB)</label>
              <input
                type="number"
                defaultValue={65536}
                className="w-full rounded-lg border bg-background px-3 py-2 text-sm font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Cryptographic Nonce Expiry</label>
              <input
                type="text"
                defaultValue="45 Seconds (Replay Window)"
                className="w-full rounded-lg border bg-background px-3 py-2 text-sm font-mono"
              />
            </div>
          </div>
        </div>

        <div className="rounded-xl border bg-card p-6 shadow-sm space-y-4">
          <h2 className="text-base font-semibold">Edge Daemon &amp; Serial Bridge Config</h2>
          <div className="space-y-3 text-sm">
            <div>
              <label className="block text-xs font-medium mb-1">USB CDC Serial Baud Rate</label>
              <input
                type="number"
                defaultValue={115200}
                className="w-full rounded-lg border bg-background px-3 py-2 text-sm font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">SQLite Journal Mode</label>
              <input
                type="text"
                defaultValue="WAL (Write-Ahead Logging)"
                readOnly
                className="w-full rounded-lg border bg-muted px-3 py-2 text-sm font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Cloud Sync Heartbeat Interval</label>
              <input
                type="text"
                defaultValue="60 Seconds"
                className="w-full rounded-lg border bg-background px-3 py-2 text-sm font-mono"
              />
            </div>
          </div>
        </div>
      </div>

      <Button onClick={() => toast.success("System configuration saved.")}>
        <Save className="mr-2 h-4 w-4" /> Save System Settings
      </Button>
    </div>
  );
}

