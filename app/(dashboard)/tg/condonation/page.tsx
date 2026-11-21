"use client";

import { useState } from "react";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { FileCheck, CheckCircle2, AlertTriangle, ShieldCheck, Download, Send } from "lucide-react";
import { toast } from "sonner";

export default function TGCondonationPage() {
  const [candidates, setCandidates] = useState([
    {
      id: "std_2",
      name: "Pooja Patel",
      rollNo: "TE-02",
      enrollmentNo: "EN2024COMP043",
      rawAttendance: 73.2,
      totalWorkingDays: 60,
      rawAttendedDays: 44,
      approvedDutyDays: 2, // Represented college in Hackathon
      approvedMedicalDays: 0,
      condonedAttendance: 76.6, // (44 + 2) / 60 * 100
      reason: "Smart India Hackathon finals representative (Duty leave approved)",
      status: "READY_FOR_RECOMMENDATION",
    },
    {
      id: "std_5",
      name: "Vikram Malhotra",
      rollNo: "TE-05",
      enrollmentNo: "EN2024COMP046",
      rawAttendance: 71.5,
      totalWorkingDays: 60,
      rawAttendedDays: 43,
      approvedDutyDays: 3,
      approvedMedicalDays: 0,
      condonedAttendance: 76.6,
      reason: "Inter-collegiate sports tournament (College Football Team captain)",
      status: "READY_FOR_RECOMMENDATION",
    },
    {
      id: "std_3",
      name: "Amit Deshmukh",
      rollNo: "TE-03",
      enrollmentNo: "EN2024COMP044",
      rawAttendance: 68.0,
      totalWorkingDays: 60,
      rawAttendedDays: 40,
      approvedDutyDays: 0,
      approvedMedicalDays: 4, // Hospitalization with medical certificate
      condonedAttendance: 73.3, // Still below 75, requires special HOD review
      reason: "Hospitalization due to dengue fever; medical certificate verified by campus doctor",
      status: "SPECIAL_HOD_DISCRETION",
    },
  ]);

  const handleSubmitToHOD = (candidateId: string, studentName: string) => {
    setCandidates(
      candidates.map((c) => (c.id === candidateId ? { ...c, status: "SUBMITTED_TO_HOD" } : c))
    );
    toast.success(`Condonation docket for ${studentName} successfully submitted to HOD!`);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Attendance Condonation Docket Packager"
        description="Section 6.5 &amp; Ordinance 119: Bundle institutional duty leaves &amp; medical certificates to compute condoned exam eligibility"
      >
        <Button
          onClick={() => {
            toast.success("Batch Condonation Docket for TE-A submitted to HOD office!");
            setCandidates(candidates.map((c) => ({ ...c, status: "SUBMITTED_TO_HOD" })));
          }}
        >
          <Send className="mr-2 h-4 w-4" /> Submit All Verified Dockets to HOD
        </Button>
      </PageHeader>

      <div className="rounded-xl border border-primary/20 bg-primary/5 p-4 flex items-center justify-between text-xs text-muted-foreground">
        <div className="flex items-center gap-2 text-primary font-semibold">
          <ShieldCheck className="h-4 w-4" />
          <span>Statutory University Ordinance Condonation Norms:</span>
        </div>
        <p className="max-w-2xl text-[11px] leading-relaxed">
          Students scoring between <strong>65.0% and 74.9%</strong> who possess authentic duty exemptions (hackathons, sports, NSS) or certified medical hospitalizations are eligible for Teacher Guardian condonation recommendations.
        </p>
      </div>

      <div className="rounded-2xl border bg-card p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b pb-3">
          <h2 className="text-base font-bold">Eligible Condonation Candidates (Cohort TE-A)</h2>
          <span className="text-xs text-muted-foreground font-mono">{candidates.length} Cases in Condonable Range (65%-74.9%)</span>
        </div>

        <div className="space-y-4">
          {candidates.map((c) => {
            const willBeEligible = c.condonedAttendance >= 75;
            const isSubmitted = c.status === "SUBMITTED_TO_HOD";

            return (
              <div
                key={c.id}
                className="rounded-xl border p-5 bg-card flex flex-col md:flex-row items-start md:items-center justify-between gap-4 transition hover:shadow-md"
              >
                <div className="space-y-1.5 flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-bold text-foreground">{c.name}</h3>
                    <span className="font-mono text-xs text-muted-foreground">({c.rollNo} • {c.enrollmentNo})</span>
                  </div>

                  <p className="text-xs text-muted-foreground">{c.reason}</p>

                  <div className="flex flex-wrap items-center gap-3 text-xs pt-1 font-mono">
                    <span className="text-muted-foreground">
                      Conducted: <strong>{c.totalWorkingDays}</strong>
                    </span>
                    <span>•</span>
                    <span className="text-muted-foreground">
                      Punched: <strong>{c.rawAttendedDays}</strong>
                    </span>
                    <span>•</span>
                    <span className="text-primary font-semibold">
                      + {c.approvedDutyDays + c.approvedMedicalDays} Duty/Medical Days
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-6">
                  <div className="text-center">
                    <div className="text-[10px] uppercase font-semibold text-muted-foreground">Raw Attendance</div>
                    <div className="text-base font-bold font-mono text-destructive">{c.rawAttendance}%</div>
                  </div>

                  <div className="text-center">
                    <div className="text-[10px] uppercase font-semibold text-muted-foreground">Condoned Rate</div>
                    <div
                      className={`text-lg font-black font-mono ${
                        willBeEligible ? "text-green-600" : "text-amber-600"
                      }`}
                    >
                      {c.condonedAttendance}%
                    </div>
                  </div>

                  <div className="text-right">
                    <Button
                      size="sm"
                      variant={isSubmitted ? "outline" : willBeEligible ? "default" : "secondary"}
                      disabled={isSubmitted}
                      onClick={() => handleSubmitToHOD(c.id, c.name)}
                    >
                      {isSubmitted ? (
                        <>
                          <CheckCircle2 className="mr-1.5 h-3.5 w-3.5 text-green-600" /> Endorsed to HOD
                        </>
                      ) : (
                        <>
                          <FileCheck className="mr-1.5 h-3.5 w-3.5" /> Endorse &amp; Forward
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
