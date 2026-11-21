"use client";

import { useState } from "react";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { MOCK_QR_LOCATIONS } from "@/lib/mock-data";
import { QrCode, Plus, Download, RefreshCw, ShieldAlert, Maximize2 } from "lucide-react";
import { toast } from "sonner";
import { DynamicQrBeaconModal } from "@/components/attendance/dynamic-qr-beacon";

export default function AdminQRLocationsPage() {
  const [selectedBeacon, setSelectedBeacon] = useState<{ code: string; label: string } | null>(null);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Permanent &amp; Dynamic QR Management"
        description="Section 6.1 &amp; 16.4: Opaque classroom and faculty room locations. QR codes identify location with rotating nonces."
      >
        <div className="flex items-center gap-2">
          <Button onClick={() => setSelectedBeacon({ code: "QR-COMP-CENTRAL", label: "Central Department Testing Beacon" })}>
            <Maximize2 className="mr-2 h-4 w-4" /> Launch Dynamic Beacon Simulator
          </Button>
          <Button variant="outline" size="sm" onClick={() => toast.info("New QR Location modal opened")}>
            <Plus className="mr-2 h-4 w-4" /> Provision QR Location
          </Button>
        </div>
      </PageHeader>

      <div className="rounded-xl border border-primary/20 bg-primary/5 p-4 text-xs text-muted-foreground space-y-1">
        <div className="flex items-center gap-1.5 font-semibold text-primary">
          <ShieldAlert className="h-4 w-4" />
          <span>Section 16.4 QR Security Architecture Rule:</span>
        </div>
        <p>
          QR codes are permanent static posters installed in classrooms. They embed solely an opaque cryptographic location identifier. Passwords, secret keys, or student credentials are NEVER stored in a static QR code.
        </p>
      </div>

      <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b bg-muted/40 text-xs font-semibold uppercase text-muted-foreground">
              <tr>
                <th className="px-4 py-3">Location Label</th>
                <th className="px-4 py-3">Opaque QR Identifier</th>
                <th className="px-4 py-3">Associated Cohort</th>
                <th className="px-4 py-3">Security State</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {MOCK_QR_LOCATIONS.map((qr) => (
                <tr key={qr.id} className="hover:bg-muted/30 transition">
                  <td className="px-4 py-3 font-semibold text-xs">
                    <div className="flex items-center gap-2">
                      <QrCode className="h-4 w-4 text-primary" />
                      <span>{qr.label}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-muted-foreground">{qr.code}</td>
                  <td className="px-4 py-3 text-xs font-semibold">{qr.year}</td>
                  <td className="px-4 py-3">
                    <span className="rounded bg-green-100 text-green-800 px-2 py-0.5 text-[10px] font-bold">
                      ACTIVE &amp; VERIFIED
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1.5">
                      <Button
                        size="xs"
                        variant="default"
                        onClick={() => setSelectedBeacon({ code: qr.code, label: qr.label })}
                      >
                        <Maximize2 className="h-3 w-3 mr-1" /> Project Dynamic Beacon
                      </Button>
                      <Button
                        size="xs"
                        variant="outline"
                        onClick={() => toast.success(`Generated Printable SVG poster for ${qr.label}`)}
                      >
                        <Download className="h-3 w-3 mr-1" /> Printable Poster
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {selectedBeacon && (
        <DynamicQrBeaconModal
          isOpen={!!selectedBeacon}
          onClose={() => setSelectedBeacon(null)}
          locationCode={selectedBeacon.code}
          roomLabel={selectedBeacon.label}
        />
      )}
    </div>
  );
}
