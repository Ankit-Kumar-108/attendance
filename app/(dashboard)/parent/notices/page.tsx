"use client";

import { useState } from "react";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { ShieldAlert, CheckCircle2, FileSignature, Clock } from "lucide-react";
import { toast } from "sonner";

export default function ParentNoticesPage() {
  const [notices, setNotices] = useState([
    {
      id: "not_1",
      title: "Mid-Term Academic Audit & Attendance Deficit Warning",
      date: "2026-11-10",
      issuer: "Dr. Rajesh Kulkarni (Teacher Guardian)",
      content:
        "Dear Parent, This is a formal institutional communication regarding your ward Rahul Sharma. While current attendance is at 86.5%, frequent morning delays in October have triggered an advisory flag. Please ensure punctual arrival before 09:00 AM.",
      acknowledged: true,
      ackTime: "Acknowledged on Nov 11, 2026, 08:30 PM",
    },
    {
      id: "not_2",
      title: "Semester End Examination (SEE) Eligibility & Detention Norms Circular",
      date: "2026-11-05",
      issuer: "Dr. Suresh Patil (Head of Department)",
      content:
        "All parents are hereby notified that as per University Ordinance 119, students failing to maintain at least 75% attendance will be detained from appearing in the winter examination. Condonation is strictly limited to verified medical or institutional duty cases.",
      acknowledged: false,
      ackTime: null,
    },
  ]);

  const handleAcknowledge = (id: string) => {
    setNotices(
      notices.map((n) =>
        n.id === id
          ? {
              ...n,
              acknowledged: true,
              ackTime: `Acknowledged on ${new Date().toLocaleDateString()}, ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`,
            }
          : n
      )
    );
    toast.success("Notice signed & acknowledged! Digital receipt forwarded to Teacher Guardian.");
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Department Notices &amp; Deficit Warnings"
        description="Official institutional alerts and mandatory parental acknowledgments"
      />

      <div className="space-y-4">
        {notices.map((n) => (
          <div
            key={n.id}
            className={`rounded-2xl border p-6 bg-card space-y-4 shadow-sm transition ${
              !n.acknowledged ? "border-amber-400 bg-amber-50/10 dark:border-amber-800" : ""
            }`}
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b pb-3">
              <div>
                <div className="flex items-center gap-2">
                  {!n.acknowledged && (
                    <span className="flex h-2.5 w-2.5 rounded-full bg-amber-500 animate-pulse" />
                  )}
                  <h2 className="text-base font-bold text-foreground">{n.title}</h2>
                </div>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Issued by: <strong className="text-foreground">{n.issuer}</strong> • Date: {n.date}
                </p>
              </div>

              <div>
                {n.acknowledged ? (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-green-100 text-green-800 dark:bg-green-950/40 dark:text-green-300 text-xs font-bold">
                    <CheckCircle2 className="h-4 w-4" /> Signed by Parent
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 text-amber-800 dark:bg-amber-950/40 dark:text-amber-300 text-xs font-bold">
                    <Clock className="h-4 w-4" /> Signature Required
                  </span>
                )}
              </div>
            </div>

            <p className="text-xs text-foreground leading-relaxed bg-muted/20 p-4 rounded-xl border">
              {n.content}
            </p>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
              <span className="text-[11px] text-muted-foreground font-mono">
                {n.ackTime ? n.ackTime : "Awaiting parent digital signature"}
              </span>

              {!n.acknowledged && (
                <Button size="sm" onClick={() => handleAcknowledge(n.id)}>
                  <FileSignature className="mr-2 h-4 w-4" /> Acknowledge &amp; Sign Digitally
                </Button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
