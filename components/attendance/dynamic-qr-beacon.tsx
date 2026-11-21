"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { QrCode, RefreshCw, Maximize2, Minimize2, X, ShieldCheck, Clock } from "lucide-react";

interface DynamicQrBeaconProps {
  isOpen: boolean;
  onClose: () => void;
  locationCode?: string;
  roomLabel?: string;
}

export function DynamicQrBeaconModal({
  isOpen,
  onClose,
  locationCode = "QR-COMP-TE-CLASSROOM",
  roomLabel = "Classroom 301 (Third Year TE-A)",
}: DynamicQrBeaconProps) {
  const [secondsLeft, setSecondsLeft] = useState(30);
  const [nonce, setNonce] = useState("NONCE-init-892f");
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    const interval = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          // Rotate nonce
          setNonce(`NONCE-${Math.random().toString(36).substring(2, 8)}-${Date.now().toString(16).slice(-4)}`);
          return 30;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className={`fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-in fade-in duration-200 ${
      isFullscreen ? "p-0" : ""
    }`}>
      <div className={`relative w-full rounded-2xl border bg-card p-6 shadow-2xl flex flex-col items-center justify-center text-center transition-all ${
        isFullscreen ? "h-screen w-screen max-w-none rounded-none border-none justify-center" : "max-w-lg"
      }`}>
        {/* Controls */}
        <div className="absolute top-4 right-4 flex items-center gap-2">
          <button
            onClick={() => setIsFullscreen(!isFullscreen)}
            className="rounded-lg p-2 text-muted-foreground hover:bg-muted hover:text-foreground transition"
            title="Toggle Fullscreen"
          >
            {isFullscreen ? <Minimize2 className="h-5 w-5" /> : <Maximize2 className="h-5 w-5" />}
          </button>
          <button
            onClick={onClose}
            className="rounded-lg p-2 text-muted-foreground hover:bg-muted hover:text-foreground transition"
            title="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Header */}
        <div className="mb-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-bold mb-2">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>Classroom Dynamic Projector Beacon</span>
          </div>
          <h2 className={`font-bold text-foreground ${isFullscreen ? "text-3xl" : "text-xl"}`}>{roomLabel}</h2>
          <p className="text-xs text-muted-foreground mt-1 font-mono">{locationCode}</p>
        </div>

        {/* Dynamic Animated QR Representation */}
        <div className="relative p-6 rounded-3xl border-4 border-primary/40 bg-white shadow-2xl flex flex-col items-center justify-center my-2">
          {/* Radar scan effect line */}
          <div className="absolute inset-x-4 top-4 h-1 bg-primary/60 blur-[1px] animate-pulse" />
          
          {/* Simulated SVG QR Graphic */}
          <div className="w-56 h-56 md:w-64 md:h-64 bg-white flex flex-col items-center justify-center relative">
            <div className="w-full h-full grid grid-cols-6 gap-1 p-2 bg-slate-900 rounded-xl">
              {Array.from({ length: 36 }).map((_, i) => (
                <div
                  key={i}
                  className={`rounded-sm transition-colors duration-500 ${
                    (i % 2 === 0 && (i + secondsLeft) % 3 === 0) || i === 0 || i === 5 || i === 30 || i === 35
                      ? "bg-white"
                      : "bg-slate-900"
                  }`}
                />
              ))}
            </div>
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="p-2 rounded-xl bg-white shadow-lg border border-slate-200">
                <QrCode className="h-8 w-8 text-primary" />
              </div>
            </div>
          </div>

          <div className="mt-3 flex items-center gap-2 font-mono text-[11px] text-slate-800 font-bold">
            <Clock className="h-3.5 w-3.5 text-primary animate-spin" />
            <span>Rotates in: <span className="text-primary text-sm">{secondsLeft}s</span></span>
          </div>
        </div>

        {/* Nonce footer */}
        <div className="mt-4 max-w-sm space-y-1">
          <div className="text-xs text-muted-foreground flex items-center justify-center gap-2">
            <span>Cryptographic Nonce:</span>
            <code className="bg-muted px-2 py-0.5 rounded text-[11px] font-mono text-foreground font-bold">
              {nonce}
            </code>
          </div>
          <p className="text-[11px] text-muted-foreground">
            Project this screen on the classroom whiteboard for student check-in.
          </p>
        </div>
      </div>
    </div>
  );
}
