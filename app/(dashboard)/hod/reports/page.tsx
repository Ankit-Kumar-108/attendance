"use client";

import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { FileBarChart, Download, FileSpreadsheet, RefreshCw, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";

export default function HODReportsPage() {
  const reports = [
    { title: "Monthly Student Department Attendance", format: "PDF / Excel", description: "Consolidated monthly register across FE, SE, TE, and BE cohorts", size: "2.4 MB" },
    { title: "Teaching Register Audit (Duration & Missed Classes)", format: "PDF", description: "Class-by-class audit log showing late starts, auto-closed sessions, and substitutions", size: "1.8 MB" },
    { title: "Faculty Daily Presence & Departure Register", format: "Excel (XLSX)", description: "Daily check-in, half-day approvals, and leave accounting", size: "850 KB" },
    { title: "Attendance Deficit & Debarment Risk Register", format: "PDF", description: "Students below 75% threshold with TG warning histories", size: "620 KB" },
  ];

  const handleExport = (title: string) => {
    toast.success(`Generating and downloading: ${title}`);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Department Reports &amp; Exports"
        description="Section 23: Canonical reporting exports and Google Sheets one-way backup sync status"
      />

      {/* Google Sheets One-Way Sync Card (Section 23) */}
      <div className="rounded-xl border border-primary/20 bg-primary/5 p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 font-semibold text-sm">
            <FileSpreadsheet className="h-4 w-4 text-green-600" />
            <span>Google Sheets One-Way Cloud Sync (Section 23)</span>
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">
            PostgreSQL is canonical source of truth. Background job exports verified attendance to Google Sheets every 60 minutes.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs text-green-600 font-medium flex items-center gap-1">
            <CheckCircle2 className="h-4 w-4" /> Last Synced: 12:45 PM
          </span>
          <Button size="xs" variant="outline" onClick={() => toast.success("Triggered Google Sheets background export job!")}>
            <RefreshCw className="mr-1.5 h-3.5 w-3.5" /> Sync Now
          </Button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {reports.map((r, i) => (
          <div key={i} className="rounded-xl border bg-card p-5 shadow-sm space-y-3">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-sm font-semibold">{r.title}</h3>
                <span className="text-[10px] uppercase font-bold text-primary bg-primary/10 px-2 py-0.5 rounded">
                  {r.format}
                </span>
              </div>
              <span className="text-xs text-muted-foreground">{r.size}</span>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              {r.description}
            </p>
            <div className="pt-2 border-t">
              <Button size="xs" onClick={() => handleExport(r.title)}>
                <Download className="mr-1.5 h-3.5 w-3.5" /> Download Report
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

