"use client";

import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { MOCK_HARDWARE_NODES } from "@/lib/mock-data";
import { Cpu, Plus, RefreshCw, Terminal, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";

export default function AdminHardwarePage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="ESP32-S3 Hardware Node Management"
        description="Section 8 &amp; 21: BLE GATT Server, USB CDC Serial framed message protocol, and persistent flash buffer monitoring"
      >
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => toast.success("Pinged all hardware nodes. USB Serial ACK received in 4ms.")}>
            <RefreshCw className="mr-2 h-4 w-4" /> Send Diagnostics Ping
          </Button>
          <Button size="sm" onClick={() => toast.info("Register Node form opened")}>
            <Plus className="mr-2 h-4 w-4" /> Register Node
          </Button>
        </div>
      </PageHeader>

      <div className="rounded-xl border border-primary/20 bg-primary/5 p-5 text-xs text-muted-foreground space-y-2">
        <div className="flex items-center gap-2 text-primary font-semibold">
          <Cpu className="h-4 w-4" />
          <span>Section 8 Technical Decision Verdict:</span>
        </div>
        <p className="leading-relaxed">
          The initial department MVP utilizes <strong>one central ESP32-S3 development board</strong> connected via USB CDC Serial to the Lab PC. While BLE acts as proximity proof rather than room-isolated certainty, the firmware and database architecture are multi-node ready for when individual classroom nodes are deployed in future phases.
        </p>
      </div>

      <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b bg-muted/40 text-xs font-semibold uppercase text-muted-foreground">
              <tr>
                <th className="px-4 py-3">Node Label &amp; Location</th>
                <th className="px-4 py-3">Hardware Node ID</th>
                <th className="px-4 py-3">Firmware Build</th>
                <th className="px-4 py-3">Transport Channel</th>
                <th className="px-4 py-3">Buffered Flash Events</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {MOCK_HARDWARE_NODES.map((node) => (
                <tr key={node.id} className="hover:bg-muted/30 transition">
                  <td className="px-4 py-3 font-semibold text-xs">
                    <div>{node.label}</div>
                    <div className="text-[10px] text-muted-foreground">Uptime: {node.uptime}</div>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs">{node.nodeId}</td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">{node.firmwareVer}</td>
                  <td className="px-4 py-3 text-xs">
                    <span className="font-mono text-[11px] bg-muted px-1.5 py-0.5 rounded">
                      USB CDC (COM3 / 115200)
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs font-mono">
                    {node.bufferedEvents > 0 ? (
                      <span className="text-amber-600 font-bold">{node.bufferedEvents} events waiting ACK</span>
                    ) : (
                      <span className="text-green-600 font-medium">0 (All ACKed)</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center px-2 py-0.5 text-[10px] font-bold rounded-full ${
                      node.status === "ONLINE" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
                    }`}>
                      {node.status}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <Button
                      variant="ghost"
                      size="xs"
                      onClick={() => toast.info(`Viewing serial stream for ${node.nodeId}`)}
                    >
                      <Terminal className="h-3.5 w-3.5 mr-1" /> Serial Console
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

