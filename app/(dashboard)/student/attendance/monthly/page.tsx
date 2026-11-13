"use client";

import { useState } from "react";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, Info } from "lucide-react";
import Link from "next/link";

// Mock monthly calendar data for November 2026
const DAYS_IN_MONTH = 30;
const START_DAY_OFFSET = 0; // Sunday = 0

// Map dates to statuses
const STATUS_MAP: Record<number, { status: "PRESENT" | "LATE" | "ABSENT" | "APPROVED_LEAVE" | "HOLIDAY" | "FUTURE"; time?: string }> = {
  1: { status: "HOLIDAY" },
  2: { status: "PRESENT", time: "09:05 AM" },
  3: { status: "PRESENT", time: "09:10 AM" },
  4: { status: "PRESENT", time: "08:55 AM" },
  5: { status: "APPROVED_LEAVE" },
  6: { status: "APPROVED_LEAVE" },
  7: { status: "HOLIDAY" },
  8: { status: "HOLIDAY" },
  9: { status: "PRESENT", time: "09:01 AM" },
  10: { status: "ABSENT" },
  11: { status: "LATE", time: "09:28 AM" },
  12: { status: "PRESENT", time: "09:08 AM" },
  13: { status: "PRESENT", time: "09:12 AM" }, // Today
  14: { status: "HOLIDAY" },
  15: { status: "HOLIDAY" },
  // 16-30 future
};

export default function MonthlyAttendancePage() {
  const [currentMonth] = useState("November 2026");

  const getStatusColor = (status?: string) => {
    switch (status) {
      case "PRESENT":
        return "bg-green-100 text-green-800 border-green-300 dark:bg-green-950/40 dark:text-green-300 dark:border-green-800";
      case "LATE":
        return "bg-yellow-100 text-yellow-800 border-yellow-300 dark:bg-yellow-950/40 dark:text-yellow-300 dark:border-yellow-800";
      case "ABSENT":
        return "bg-red-100 text-red-800 border-red-300 dark:bg-red-950/40 dark:text-red-300 dark:border-red-800";
      case "APPROVED_LEAVE":
        return "bg-blue-100 text-blue-800 border-blue-300 dark:bg-blue-950/40 dark:text-blue-300 dark:border-blue-800";
      case "HOLIDAY":
        return "bg-muted/50 text-muted-foreground border-transparent";
      default:
        return "bg-card text-muted-foreground/60 border-border/50";
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Monthly Attendance Calendar"
        description="Visual day-by-day distribution of attendance events"
      >
        <Link href="/student/attendance">
          <Button variant="outline" size="sm">
            Table View
          </Button>
        </Link>
      </PageHeader>

      {/* Calendar Controls */}
      <div className="flex items-center justify-between rounded-xl border bg-card p-4">
        <div className="flex items-center gap-2">
          <h2 className="text-base font-semibold">{currentMonth}</h2>
          <span className="text-xs text-muted-foreground">(TE Computer Engineering)</span>
        </div>
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon-sm">
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon-sm">
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="rounded-xl border bg-card p-4 shadow-sm">
        <div className="grid grid-cols-7 gap-2 text-center text-xs font-semibold text-muted-foreground mb-2">
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
            <div key={day} className="py-2">{day}</div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-2">
          {/* Days */}
          {Array.from({ length: DAYS_IN_MONTH }).map((_, idx) => {
            const dayNum = idx + 1;
            const data = STATUS_MAP[dayNum] || { status: dayNum > 13 ? "FUTURE" : "PRESENT" };
            const isToday = dayNum === 13;

            return (
              <div
                key={dayNum}
                className={`min-h-[75px] rounded-lg border p-2 flex flex-col justify-between transition hover:shadow-xs ${getStatusColor(
                  data.status
                )} ${isToday ? "ring-2 ring-primary ring-offset-2" : ""}`}
              >
                <div className="flex items-center justify-between">
                  <span className={`text-xs font-bold ${isToday ? "underline text-primary" : ""}`}>
                    {dayNum}
                  </span>
                  {isToday && (
                    <span className="text-[9px] font-semibold uppercase bg-primary text-primary-foreground px-1 rounded">
                      Today
                    </span>
                  )}
                </div>
                <div className="text-[10px] font-medium tracking-tight">
                  {data.status === "FUTURE" ? "" : data.status.replace("_", " ")}
                  {data.time && <div className="text-[9px] opacity-80">{data.time}</div>}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Legend & Denominator Policy */}
      <div className="rounded-xl border bg-muted/20 p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-1.5">
            <div className="h-3 w-3 rounded bg-green-500" />
            <span>Present</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="h-3 w-3 rounded bg-yellow-500" />
            <span>Late</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="h-3 w-3 rounded bg-red-500" />
            <span>Absent</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="h-3 w-3 rounded bg-blue-500" />
            <span>Approved Leave</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="h-3 w-3 rounded bg-gray-400" />
            <span>Weekend / Holiday</span>
          </div>
        </div>

        <div className="flex items-center gap-1 text-muted-foreground">
          <Info className="h-3.5 w-3.5" />
          <span>Formula: Present / (Eligible Working Days − Approved Leave) × 100</span>
        </div>
      </div>
    </div>
  );
}

