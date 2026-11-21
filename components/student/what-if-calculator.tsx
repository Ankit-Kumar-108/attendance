"use client";

import { useState } from "react";
import { Calculator, Sparkles, TrendingUp, AlertTriangle, CheckCircle2, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";

interface WhatIfCalculatorProps {
  currentPercentage: number;
  totalConductedDays?: number;
  totalAttendedDays?: number;
}

export function WhatIfAttendanceCalculator({
  currentPercentage = 73.2,
  totalConductedDays = 40,
  totalAttendedDays = 29,
}: WhatIfCalculatorProps) {
  const [targetPercentage, setTargetPercentage] = useState(75);
  const [upcomingLectures, setUpcomingLectures] = useState(25);

  // Math:
  // (attended + X) / (conducted + X) = target / 100
  // 100 * attended + 100X = target * conducted + target * X
  // X * (100 - target) = target * conducted - 100 * attended
  // X = (target * conducted - 100 * attended) / (100 - target)
  const calculateClassesNeeded = () => {
    if (currentPercentage >= targetPercentage) return 0;
    const numerator = targetPercentage * totalConductedDays - 100 * totalAttendedDays;
    const denominator = 100 - targetPercentage;
    if (denominator <= 0) return 0;
    const needed = Math.ceil(numerator / denominator);
    return needed > 0 ? needed : 0;
  };

  // Safe missable / Bunk capacity:
  // attended / (conducted + M) = target / 100
  // 100 * attended = target * (conducted + M)
  // M = (100 * attended / target) - conducted
  const calculateSafeBunkCapacity = () => {
    if (currentPercentage < targetPercentage) return 0;
    const maxTotalDays = Math.floor((100 * totalAttendedDays) / targetPercentage);
    const canMiss = maxTotalDays - totalConductedDays;
    return canMiss > 0 ? canMiss : 0;
  };

  const classesNeeded = calculateClassesNeeded();
  const safeBunk = calculateSafeBunkCapacity();
  const isCurrentlyEligible = currentPercentage >= 75;

  return (
    <div className="rounded-2xl border bg-card p-6 shadow-sm space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b pb-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Calculator className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-bold flex items-center gap-2">
              <span>Attendance &ldquo;What-If&rdquo; Predictor</span>
              <span className="text-[10px] font-semibold uppercase tracking-wider bg-primary/10 text-primary px-2 py-0.5 rounded-full">
                Interactive Simulator
              </span>
            </h2>
            <p className="text-xs text-muted-foreground">
              Calculate required attendances or safe absences to satisfy the 75% department threshold
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-muted-foreground">Current Rate:</span>
          <span
            className={`font-mono text-base font-bold px-2.5 py-0.5 rounded-lg ${
              isCurrentlyEligible
                ? "bg-green-100 text-green-800 dark:bg-green-950/40 dark:text-green-300"
                : "bg-red-100 text-red-800 dark:bg-red-950/40 dark:text-red-300"
            }`}
          >
            {currentPercentage}%
          </span>
        </div>
      </div>

      {/* Target Selector */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <div className="flex justify-between items-center mb-1.5">
            <label className="text-xs font-semibold uppercase text-muted-foreground">
              Target Eligibility Threshold
            </label>
            <span className="text-xs font-bold text-primary">{targetPercentage}%</span>
          </div>
          <div className="flex gap-2">
            {[75, 80, 85, 90].map((t) => (
              <Button
                key={t}
                size="xs"
                variant={targetPercentage === t ? "default" : "outline"}
                onClick={() => setTargetPercentage(t)}
                className="flex-1 font-semibold"
              >
                {t}% {t === 75 ? "(Mandatory)" : ""}
              </Button>
            ))}
          </div>
        </div>

        <div>
          <div className="flex justify-between items-center mb-1.5">
            <label className="text-xs font-semibold uppercase text-muted-foreground">
              Upcoming Semester Lectures (Est.)
            </label>
            <span className="text-xs font-mono font-bold">{upcomingLectures} Classes</span>
          </div>
          <input
            type="range"
            min={5}
            max={60}
            value={upcomingLectures}
            onChange={(e) => setUpcomingLectures(parseInt(e.target.value))}
            className="w-full accent-primary h-2 bg-muted rounded-lg cursor-pointer"
          />
        </div>
      </div>

      {/* Calculation Output Cards */}
      <div className="grid gap-4 sm:grid-cols-2">
        {currentPercentage < targetPercentage ? (
          <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 space-y-2">
            <div className="flex items-center gap-2 text-destructive font-semibold text-xs">
              <AlertTriangle className="h-4 w-4" />
              <span>Recovery Requirement</span>
            </div>
            <p className="text-2xl font-black font-mono text-destructive">
              {classesNeeded} <span className="text-xs font-medium font-sans text-muted-foreground">consecutive classes</span>
            </p>
            <p className="text-xs text-muted-foreground leading-relaxed">
              You must attend the next <strong className="text-foreground">{classesNeeded} lectures</strong> without a single absence to cross the <strong className="text-primary">{targetPercentage}%</strong> eligibility threshold.
            </p>
          </div>
        ) : (
          <div className="rounded-xl border border-green-500/30 bg-green-500/5 p-4 space-y-2">
            <div className="flex items-center gap-2 text-green-700 dark:text-green-300 font-semibold text-xs">
              <CheckCircle2 className="h-4 w-4" />
              <span>Safe Absence Buffer (&ldquo;Bunk Capacity&rdquo;)</span>
            </div>
            <p className="text-2xl font-black font-mono text-green-700 dark:text-green-300">
              {safeBunk} <span className="text-xs font-medium font-sans text-muted-foreground">classes safe to miss</span>
            </p>
            <p className="text-xs text-muted-foreground leading-relaxed">
              You can afford to miss up to <strong className="text-foreground">{safeBunk} classes</strong> and still remain safely above your target of <strong className="text-primary">{targetPercentage}%</strong>.
            </p>
          </div>
        )}

        <div className="rounded-xl border bg-muted/40 p-4 space-y-2 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-primary font-semibold text-xs mb-1">
              <Sparkles className="h-4 w-4" />
              <span>Semester End Projected Outcome</span>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              If you maintain a 100% attendance rate across the upcoming {upcomingLectures} lectures:
            </p>
          </div>
          <div className="pt-2 border-t flex items-center justify-between">
            <span className="text-xs font-semibold text-muted-foreground">Max Achievable:</span>
            <span className="font-mono text-lg font-black text-primary">
              {(((totalAttendedDays + upcomingLectures) / (totalConductedDays + upcomingLectures)) * 100).toFixed(1)}%
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
