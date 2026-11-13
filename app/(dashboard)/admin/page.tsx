"use client";

import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { MOCK_HARDWARE_NODES, MOCK_QR_LOCATIONS } from "@/lib/mock-data";
import {
  Cpu,
  Users,
  QrCode,
  Smartphone,
  RefreshCw,
  HardDrive,
  ShieldCheck,
  CheckCircle2,
  ArrowRight,
} from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";

export default function AdminDashboard() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Technical Infrastructure &amp; Super Admin Portal"
        description="Hardware Management, ESP32-S3 Configuration, Edge-to-Cloud Synchronization &amp; User Provisioning"
      >
        <div className="flex items-center gap-2">
          <Link href="/admin/sync">
            <Button variant="outline" size="sm">
              <RefreshCw className="mr-2 h-4 w-4" /> Edge Sync Monitor
            </Button>
          </Link>
          <Link href="/admin/users">
            <Button size="sm">
              <Users className="mr-2 h-4 w-4" /> Manage Users
            </Button>
          </Link>
        </div>
      </PageHeader>

      {/* Infrastructure Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="ESP32-S3 Hardware Nodes"
          value="1 Active / 1 MVP"
          description="Central Node in Lab 301"
          icon={Cpu}
        />
        <StatCard
          title="Registered Department Users"
          value="305 Accounts"
          description="300 Students • 5 Faculty"
          icon={Users}
        />
        <StatCard
          title="Active Cryptographic Devices"
          value="300 Devices"
          description="Bound with Asymmetric Keystores"
          icon={Smartphone}
        />
        <StatCard
          title="Edge Sync Status"
          value="Healthy (WAL)"
          description="Zero pending offline transactions"
          icon={HardDrive}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Hardware Status */}
        <div className="rounded-xl border bg-card p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold">Registered Hardware Nodes (Section 8)</h2>
              <p className="text-xs text-muted-foreground">ESP32-S3 BLE GATT Servers &amp; USB Serial CDC</p>
            </div>
            <Link href="/admin/hardware" className="text-xs text-primary hover:underline flex items-center gap-1">
              Configure <ArrowRight className="h-3 w-3" />
            </Link>
          </div>

          <div className="space-y-3">
            {MOCK_HARDWARE_NODES.map((node) => (
              <div key={node.id} className="flex items-center justify-between border rounded-lg p-3 hover:bg-muted/30">
                <div>
                  <div className="font-semibold text-sm">{node.label}</div>
                  <div className="text-xs text-muted-foreground font-mono">{node.nodeId}</div>
                  <div className="text-[11px] text-muted-foreground mt-0.5">
                    Firmware: {node.firmwareVer} • Uptime: {node.uptime}
                  </div>
                </div>
                <div className="text-right space-y-1">
                  <span className={`inline-flex items-center px-2 py-0.5 text-[10px] font-bold rounded-full ${
                    node.status === "ONLINE" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
                  }`}>
                    {node.status}
                  </span>
                  <div className="text-[10px] text-muted-foreground">Buffer: {node.bufferedEvents} events</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* QR Locations */}
        <div className="rounded-xl border bg-card p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold">Permanent Static QR Locations (Section 6.1)</h2>
              <p className="text-xs text-muted-foreground">Opaque location identifiers (Classroom &amp; Faculty)</p>
            </div>
            <Link href="/admin/qr-locations" className="text-xs text-primary hover:underline flex items-center gap-1">
              Manage QRs <ArrowRight className="h-3 w-3" />
            </Link>
          </div>

          <div className="space-y-3">
            {MOCK_QR_LOCATIONS.slice(0, 4).map((qr) => (
              <div key={qr.id} className="flex items-center justify-between border rounded-lg p-3 hover:bg-muted/30">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <QrCode className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="font-semibold text-xs">{qr.label}</div>
                    <div className="text-[11px] text-muted-foreground font-mono">{qr.code}</div>
                  </div>
                </div>
                <span className="text-[10px] bg-green-100 text-green-800 px-2 py-0.5 rounded-full font-bold">
                  Active
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

