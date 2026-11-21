"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Cpu, RefreshCw, CheckCircle2, ShieldCheck, X, Wifi, AlertTriangle } from "lucide-react";
import { toast } from "sonner";

interface OtaFirmwareModalProps {
  isOpen: boolean;
  onClose: () => void;
  nodeId?: string;
  nodeLabel?: string;
}

export function OtaFirmwareModal({
  isOpen,
  onClose,
  nodeId = "ESP32S3-COMP-CENTRAL-01",
  nodeLabel = "Central Dept BLE Node (Lab 301)",
}: OtaFirmwareModalProps) {
  const [currentVer] = useState("v2.1.0-secure-ble");
  const [targetVer, setTargetVer] = useState("v2.2.0-ble-fast-gatt");
  const [isUpdating, setIsUpdating] = useState(false);
  const [progress, setProgress] = useState(0);

  if (!isOpen) return null;

  const handleStartOTA = () => {
    setIsUpdating(true);
    setProgress(10);

    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsUpdating(false);
          toast.success(`OTA Firmware upgrade to ${targetVer} applied successfully! Node rebooted.`);
          return 100;
        }
        return prev + 25;
      });
    }, 800);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="relative w-full max-w-md rounded-2xl border bg-card p-6 shadow-2xl space-y-5">
        <div className="flex items-center justify-between border-b pb-3">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Cpu className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold">Hardware OTA Firmware Console</h2>
              <p className="text-xs text-muted-foreground font-mono">{nodeId}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground transition"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-4 text-xs">
          <div className="rounded-xl border bg-muted/30 p-3 space-y-2">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Node Label:</span>
              <span className="font-semibold text-foreground">{nodeLabel}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Active Firmware:</span>
              <span className="font-mono font-bold text-foreground">{currentVer}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Connection Bus:</span>
              <span className="font-mono text-green-600 font-bold">USB CDC Serial / 115200</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Signal Quality (RSSI):</span>
              <span className="font-mono text-foreground">-48 dBm (Excellent)</span>
            </div>
          </div>

          <div>
            <label className="block font-semibold uppercase text-muted-foreground mb-1">
              Target Release Candidate Image
            </label>
            <select
              value={targetVer}
              onChange={(e) => setTargetVer(e.target.value)}
              disabled={isUpdating}
              className="w-full rounded-lg border bg-background px-3 py-2 text-xs font-mono font-medium"
            >
              <option value="v2.2.0-ble-fast-gatt">v2.2.0-ble-fast-gatt (Optimized Nonce Exchange)</option>
              <option value="v2.1.1-hotfix-reboot">v2.1.1-hotfix-reboot (Watchdog Timer Patch)</option>
            </select>
          </div>

          {isUpdating ? (
            <div className="space-y-2 py-3 text-center">
              <div className="w-full h-3 bg-muted rounded-full overflow-hidden">
                <div
                  className="h-full bg-primary transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <p className="font-mono text-xs text-primary font-bold">
                Flashing Flash Partition... {progress}%
              </p>
            </div>
          ) : progress === 100 ? (
            <div className="rounded-xl border border-green-500/30 bg-green-500/10 p-3 text-center text-xs text-green-700 dark:text-green-300 font-semibold flex items-center justify-center gap-2">
              <CheckCircle2 className="h-4 w-4" /> Firmware successfully flashed!
            </div>
          ) : (
            <Button onClick={handleStartOTA} className="w-full">
              <RefreshCw className="mr-2 h-4 w-4" /> Trigger Wireless OTA Flash
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
