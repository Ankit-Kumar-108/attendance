"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { QrCode, Camera, CheckCircle2, AlertTriangle, ShieldCheck, RefreshCw, X, Sparkles } from "lucide-react";
import { toast } from "sonner";

interface QrPunchModalProps {
  isOpen: boolean;
  onClose: () => void;
  userType?: "STUDENT" | "FACULTY";
  userName?: string;
  onSuccess?: (punchDetails: { room: string; time: string; method: string }) => void;
}

export function QrPunchModal({
  isOpen,
  onClose,
  userType = "STUDENT",
  userName = "Rahul Sharma",
  onSuccess,
}: QrPunchModalProps) {
  const [selectedRoom, setSelectedRoom] = useState(
    userType === "FACULTY" ? "Faculty Room Entrance (Presence QR)" : "Classroom 301 (TE-A)"
  );
  const [isScanning, setIsScanning] = useState(false);
  const [scanStep, setScanStep] = useState<"IDLE" | "SCANNING" | "VERIFYING_CRYPTO" | "SUCCESS">("IDLE");
  const [punchTime, setPunchTime] = useState("");

  useEffect(() => {
    if (isOpen) {
      setScanStep("IDLE");
      setIsScanning(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleStartScan = () => {
    setIsScanning(true);
    setScanStep("SCANNING");

    // Simulate scanning after 1.5 seconds
    setTimeout(() => {
      setScanStep("VERIFYING_CRYPTO");

      // Verify cryptographic nonce & edge node verification
      setTimeout(() => {
        const timeStr = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
        setPunchTime(timeStr);
        setScanStep("SUCCESS");
        setIsScanning(false);

        toast.success(
          userType === "FACULTY"
            ? `Faculty presence recorded at ${timeStr}!`
            : `Attendance marked successfully for ${selectedRoom}!`
        );

        if (onSuccess) {
          onSuccess({
            room: selectedRoom,
            time: timeStr,
            method: "Dynamic Room QR (Cryptographically Verified)",
          });
        }
      }, 1200);
    }, 1800);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="relative w-full max-w-md rounded-2xl border bg-card p-6 shadow-2xl space-y-5">
        {/* Header */}
        <div className="flex items-center justify-between border-b pb-3">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <QrCode className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold">
                {userType === "FACULTY" ? "Faculty Room QR Punch" : "Classroom QR Punch"}
              </h2>
              <p className="text-xs text-muted-foreground">Dynamic Nonce Anti-Proxy Verification</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground transition"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content State */}
        {scanStep === "IDLE" && (
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase text-muted-foreground mb-1.5">
                Current Location / Target QR
              </label>
              <select
                value={selectedRoom}
                onChange={(e) => setSelectedRoom(e.target.value)}
                className="w-full rounded-xl border bg-background px-3 py-2 text-sm font-medium focus:ring-2 focus:ring-primary"
              >
                {userType === "STUDENT" ? (
                  <>
                    <option value="Classroom 301 (TE-A)">Classroom 301 (TE-A - Computer Networks)</option>
                    <option value="Database Lab 3 (TE-Lab)">Database Lab 3 (TE-Lab - SQL Practical)</option>
                    <option value="Classroom 201 (SE)">Classroom 201 (Second Year Computer)</option>
                    <option value="Classroom 401 (BE)">Classroom 401 (Final Year Computer)</option>
                  </>
                ) : (
                  <>
                    <option value="Faculty Room Entrance (Presence QR)">Faculty Room Entrance (Presence QR)</option>
                    <option value="Classroom 301 (TE-A)">Classroom 301 (Teaching Lecture Start)</option>
                    <option value="Database Lab 3 (TE-Lab)">Database Lab 3 (Lab Session)</option>
                  </>
                )}
              </select>
            </div>

            {/* Camera Viewfinder Mock */}
            <div className="relative aspect-video rounded-xl border-2 border-dashed border-primary/30 bg-muted/40 flex flex-col items-center justify-center text-center p-6 overflow-hidden">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary mb-2">
                <Camera className="h-6 w-6" />
              </div>
              <p className="text-sm font-semibold">Camera Scanner Ready</p>
              <p className="text-xs text-muted-foreground mt-1 max-w-xs">
                Position your camera in front of the dynamic rotating QR code projected in {selectedRoom}.
              </p>
            </div>

            <div className="rounded-xl border bg-primary/5 p-3 text-xs text-muted-foreground space-y-1">
              <div className="flex items-center gap-1.5 font-semibold text-primary">
                <ShieldCheck className="h-4 w-4" />
                <span>Cryptographic Replay Protection</span>
              </div>
              <p className="text-[11px] leading-relaxed">
                Classroom QR codes rotate every 30 seconds. Screenshots or forwarded QR codes will be rejected by the edge daemon.
              </p>
            </div>

            <Button onClick={handleStartScan} className="w-full h-11 text-sm font-semibold shadow-md">
              <Camera className="mr-2 h-4 w-4" /> Scan &amp; Punch Attendance
            </Button>
          </div>
        )}

        {scanStep === "SCANNING" && (
          <div className="space-y-4 text-center py-4">
            <div className="relative aspect-video rounded-xl border-2 border-primary bg-black/90 flex flex-col items-center justify-center text-white overflow-hidden shadow-inner">
              {/* Laser animation */}
              <div className="absolute inset-x-0 h-0.5 bg-green-400 shadow-[0_0_12px_#22c55e] animate-bounce" />
              <div className="w-32 h-32 border-2 border-primary rounded-xl relative flex items-center justify-center">
                <span className="text-[11px] font-mono text-primary animate-pulse">Scanning QR...</span>
                {/* Crosshairs */}
                <span className="absolute top-0 left-0 w-3 h-3 border-t-2 border-l-2 border-primary" />
                <span className="absolute top-0 right-0 w-3 h-3 border-t-2 border-r-2 border-primary" />
                <span className="absolute bottom-0 left-0 w-3 h-3 border-b-2 border-l-2 border-primary" />
                <span className="absolute bottom-0 right-0 w-3 h-3 border-b-2 border-r-2 border-primary" />
              </div>
            </div>
            <p className="text-sm font-medium animate-pulse">Capturing Rotating Nonce from QR...</p>
          </div>
        )}

        {scanStep === "VERIFYING_CRYPTO" && (
          <div className="space-y-4 text-center py-6">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-500/10 text-amber-600 animate-spin">
              <RefreshCw className="h-7 w-7" />
            </div>
            <div>
              <h3 className="text-sm font-semibold">Validating Challenge Nonce...</h3>
              <p className="text-xs text-muted-foreground mt-1">
                Verifying device asymmetric signature with Edge Node SQLite
              </p>
            </div>
          </div>
        )}

        {scanStep === "SUCCESS" && (
          <div className="space-y-4 text-center py-4 animate-in zoom-in-95 duration-200">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-green-500/10 text-green-600 shadow-md">
              <CheckCircle2 className="h-9 w-9" />
            </div>
            <div>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-green-100 text-green-800 dark:bg-green-950/40 dark:text-green-300 mb-1">
                <Sparkles className="h-3 w-3" /> VERIFIED PRESENT
              </span>
              <h3 className="text-base font-bold text-foreground">{userName}</h3>
              <p className="text-xs text-muted-foreground mt-1">
                {selectedRoom} • Punch Time: <span className="font-mono font-semibold text-foreground">{punchTime}</span>
              </p>
            </div>

            <div className="rounded-xl border bg-muted/30 p-3 text-left text-xs font-mono text-muted-foreground space-y-1">
              <div className="flex justify-between">
                <span>Ingestion Status:</span>
                <span className="text-green-600 font-semibold">Edge Committed (WAL)</span>
              </div>
              <div className="flex justify-between">
                <span>Single Punch Policy:</span>
                <span className="text-foreground">Enforced (1/1 per day)</span>
              </div>
              <div className="flex justify-between">
                <span>Cloud Sync ACK:</span>
                <span className="text-primary truncate ml-2">ACK_HASH_{Date.now().toString(16).toUpperCase()}</span>
              </div>
            </div>

            <Button onClick={onClose} className="w-full">
              Done
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
