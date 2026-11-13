"use client";

import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Smartphone, Shield, KeyRound, CheckCircle2, XCircle } from "lucide-react";
import { toast } from "sonner";

export default function AdminDevicesPage() {
  const devices = [
    { id: "dev_1", student: "Rahul Sharma", enrollment: "EN2024COMP042", model: "Apple iPhone 15 Pro", os: "iOS 18.2", publicKey: "pk_secp256r1_04e76a91c33b28f74a00bc913508de1209ff82", boundAt: "2026-08-10", status: "ACTIVE" },
    { id: "dev_2", student: "Pooja Patel", enrollment: "EN2024COMP043", model: "Samsung Galaxy S24", os: "Android 15 (Keystore)", publicKey: "pk_secp256r1_0488bf1290aa67123490cbde4421189912aa", boundAt: "2026-08-11", status: "ACTIVE" },
    { id: "dev_3", student: "Vikram Malhotra", enrollment: "EN2024COMP046", model: "Google Pixel 8", os: "Android 15 (StrongBox)", publicKey: "pk_secp256r1_0499cb44331122aaff987612340001828371", boundAt: "2026-08-12", status: "ACTIVE" },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Student Registered Devices &amp; Public Keys"
        description="Section 16.1: One active registered attendance device per student. Private keys secured in Hardware Keystore."
      />

      <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b bg-muted/40 text-xs font-semibold uppercase text-muted-foreground">
              <tr>
                <th className="px-4 py-3">Student Name</th>
                <th className="px-4 py-3">Enrollment Number</th>
                <th className="px-4 py-3">Device Model &amp; OS</th>
                <th className="px-4 py-3">Registered Asymmetric Public Key</th>
                <th className="px-4 py-3">Binding Status</th>
                <th className="px-4 py-3">Admin Action</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {devices.map((d) => (
                <tr key={d.id} className="hover:bg-muted/30 transition">
                  <td className="px-4 py-3 font-semibold text-xs">{d.student}</td>
                  <td className="px-4 py-3 font-mono text-xs text-muted-foreground">{d.enrollment}</td>
                  <td className="px-4 py-3 text-xs">
                    <div>{d.model}</div>
                    <div className="text-[10px] text-muted-foreground">{d.os}</div>
                  </td>
                  <td className="px-4 py-3 text-xs">
                    <div className="font-mono text-[10px] bg-muted p-1 rounded max-w-xs truncate text-muted-foreground">
                      {d.publicKey}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className="rounded bg-green-100 text-green-800 px-2 py-0.5 text-[10px] font-bold">
                      {d.status}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <Button
                      size="xs"
                      variant="destructive"
                      onClick={() => toast.error(`Revoked device credentials for ${d.student}. Section 16.3 emergency block active.`)}
                    >
                      Emergency Revoke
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

