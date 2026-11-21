"use client";

import { useState } from "react";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Award, Download, CheckCircle2, FileText, Printer, ShieldCheck } from "lucide-react";
import { toast } from "sonner";

export default function HODAccreditationPage() {
  const [activeTab, setActiveTab] = useState<"NBA_2_2" | "NBA_2_6" | "NAAC_2_3">("NBA_2_2");

  const handleExportCSV = (reportName: string) => {
    toast.success(`Exporting official ${reportName} in CSV format for Accreditation Audit Dossier...`);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Statutory Accreditation &amp; Compliance Hub"
        description="Automated report generators formatted per National Board of Accreditation (NBA) and NAAC guidelines"
      >
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => window.print()}>
            <Printer className="mr-2 h-4 w-4" /> Print Dossier
          </Button>
          <Button size="sm" onClick={() => handleExportCSV(activeTab)}>
            <Download className="mr-2 h-4 w-4" /> Export CSV Table
          </Button>
        </div>
      </PageHeader>

      {/* Tabs */}
      <div className="flex border-b gap-2">
        <button
          onClick={() => setActiveTab("NBA_2_2")}
          className={`pb-3 px-3 text-xs font-bold border-b-2 transition ${
            activeTab === "NBA_2_2"
              ? "border-primary text-primary"
              : "border-transparent text-muted-foreground hover:text-foreground"
          }`}
        >
          NBA Criterion 2.2: Mentor-Mentee Counseling Audit
        </button>
        <button
          onClick={() => setActiveTab("NBA_2_6")}
          className={`pb-3 px-3 text-xs font-bold border-b-2 transition ${
            activeTab === "NBA_2_6"
              ? "border-primary text-primary"
              : "border-transparent text-muted-foreground hover:text-foreground"
          }`}
        >
          NBA Criterion 2.6: Continuous Attendance &amp; Teaching Registers
        </button>
        <button
          onClick={() => setActiveTab("NAAC_2_3")}
          className={`pb-3 px-3 text-xs font-bold border-b-2 transition ${
            activeTab === "NAAC_2_3"
              ? "border-primary text-primary"
              : "border-transparent text-muted-foreground hover:text-foreground"
          }`}
        >
          NAAC Metric 2.3.1: Experiential &amp; Duty Leave Records
        </button>
      </div>

      {/* Content based on active tab */}
      {activeTab === "NBA_2_2" && (
        <div className="rounded-2xl border bg-card p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b pb-3">
            <div>
              <h2 className="text-base font-bold">Criterion 2.2: Mentoring System (Teacher Guardian) Compliance</h2>
              <p className="text-xs text-muted-foreground">Department of Computer Engineering • Ratio: 1 TG : 20 Students</p>
            </div>
            <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-green-100 text-green-800 dark:bg-green-950/40 dark:text-green-300">
              100% Compliant (AICTE Norms)
            </span>
          </div>

          <div className="rounded-xl border overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead className="bg-muted/40 border-b font-semibold uppercase text-muted-foreground">
                <tr>
                  <th className="p-3">Assigned Faculty (TG)</th>
                  <th className="p-3">Cohort Division</th>
                  <th className="p-3 text-center">Assigned Mentees</th>
                  <th className="p-3 text-center">Deficit Cases Identified</th>
                  <th className="p-3 text-center">Parent Meetings Logged</th>
                  <th className="p-3 text-center">Audit Status</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                <tr className="hover:bg-muted/20">
                  <td className="p-3 font-bold">Dr. Rajesh Kulkarni</td>
                  <td className="p-3 text-muted-foreground">TE Computer (Division A)</td>
                  <td className="p-3 text-center font-mono font-bold">20</td>
                  <td className="p-3 text-center font-mono text-destructive font-bold">3</td>
                  <td className="p-3 text-center font-mono">4 Documented</td>
                  <td className="p-3 text-center">
                    <span className="inline-flex items-center gap-1 text-green-600 font-bold">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Verified
                    </span>
                  </td>
                </tr>
                <tr className="hover:bg-muted/20">
                  <td className="p-3 font-bold">Prof. Manish Shinde</td>
                  <td className="p-3 text-muted-foreground">TE Computer (Division B)</td>
                  <td className="p-3 text-center font-mono font-bold">20</td>
                  <td className="p-3 text-center font-mono text-destructive font-bold">2</td>
                  <td className="p-3 text-center font-mono">3 Documented</td>
                  <td className="p-3 text-center">
                    <span className="inline-flex items-center gap-1 text-green-600 font-bold">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Verified
                    </span>
                  </td>
                </tr>
                <tr className="hover:bg-muted/20">
                  <td className="p-3 font-bold">Prof. Anjali Verma</td>
                  <td className="p-3 text-muted-foreground">SE Computer (Division A)</td>
                  <td className="p-3 text-center font-mono font-bold">22</td>
                  <td className="p-3 text-center font-mono text-destructive font-bold">1</td>
                  <td className="p-3 text-center font-mono">2 Documented</td>
                  <td className="p-3 text-center">
                    <span className="inline-flex items-center gap-1 text-green-600 font-bold">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Verified
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === "NBA_2_6" && (
        <div className="rounded-2xl border bg-card p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b pb-3">
            <div>
              <h2 className="text-base font-bold">Criterion 2.6: Teaching-Learning Process &amp; Registers</h2>
              <p className="text-xs text-muted-foreground">Scheduled vs Actual lectures, auto-closure rates, and syllabus pacing</p>
            </div>
            <span className="font-mono text-xs font-bold text-primary">542 Sessions Logged</span>
          </div>

          <div className="rounded-xl border overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead className="bg-muted/40 border-b font-semibold uppercase text-muted-foreground">
                <tr>
                  <th className="p-3">Course Code &amp; Title</th>
                  <th className="p-3">Faculty In-Charge</th>
                  <th className="p-3 text-center">Planned Hours</th>
                  <th className="p-3 text-center">Conducted Hours</th>
                  <th className="p-3 text-center">On-Time Start %</th>
                  <th className="p-3 text-center">Compliance</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                <tr className="hover:bg-muted/20">
                  <td className="p-3 font-bold">CS302 - Computer Networks</td>
                  <td className="p-3 text-muted-foreground">Prof. Anjali Verma</td>
                  <td className="p-3 text-center font-mono">42</td>
                  <td className="p-3 text-center font-mono font-bold">32</td>
                  <td className="p-3 text-center font-mono text-green-600 font-bold">96.8%</td>
                  <td className="p-3 text-center text-green-600 font-bold">Pacing Normal</td>
                </tr>
                <tr className="hover:bg-muted/20">
                  <td className="p-3 font-bold">CS303 - Operating Systems</td>
                  <td className="p-3 text-muted-foreground">Dr. Rajesh Kulkarni</td>
                  <td className="p-3 text-center font-mono">40</td>
                  <td className="p-3 text-center font-mono font-bold">30</td>
                  <td className="p-3 text-center font-mono text-green-600 font-bold">98.2%</td>
                  <td className="p-3 text-center text-green-600 font-bold">Pacing Normal</td>
                </tr>
                <tr className="hover:bg-muted/20">
                  <td className="p-3 font-bold">CS304 - Software Engineering</td>
                  <td className="p-3 text-muted-foreground">Prof. Manish Shinde</td>
                  <td className="p-3 text-center font-mono">38</td>
                  <td className="p-3 text-center font-mono font-bold">28</td>
                  <td className="p-3 text-center font-mono text-yellow-600 font-bold">91.4%</td>
                  <td className="p-3 text-center text-blue-600 font-bold">1 Substituted</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === "NAAC_2_3" && (
        <div className="rounded-2xl border bg-card p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b pb-3">
            <div>
              <h2 className="text-base font-bold">Metric 2.3.1: Experiential &amp; Duty Leave Exemptions</h2>
              <p className="text-xs text-muted-foreground">Institutional duty leaves granted for hackathons, paper presentations, and sports</p>
            </div>
          </div>

          <div className="rounded-xl border overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead className="bg-muted/40 border-b font-semibold uppercase text-muted-foreground">
                <tr>
                  <th className="p-3">Student Name</th>
                  <th className="p-3">Event / Competition</th>
                  <th className="p-3">Duty Leave Dates</th>
                  <th className="p-3 text-center">Days Granted</th>
                  <th className="p-3 text-center">Sponsoring Body</th>
                  <th className="p-3 text-center">TG Endorsement</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                <tr className="hover:bg-muted/20">
                  <td className="p-3 font-bold">Vikram Malhotra (TE-05)</td>
                  <td className="p-3 text-muted-foreground">Smart India Hackathon Finals</td>
                  <td className="p-3 font-mono">Nov 10 - Nov 11, 2026</td>
                  <td className="p-3 text-center font-mono font-bold">2 Days</td>
                  <td className="p-3 text-center">Ministry of Education (Govt of India)</td>
                  <td className="p-3 text-center text-green-600 font-bold">Approved</td>
                </tr>
                <tr className="hover:bg-muted/20">
                  <td className="p-3 font-bold">Rohan Nair (TE-07)</td>
                  <td className="p-3 text-muted-foreground">NSS National Integration Camp</td>
                  <td className="p-3 font-mono">Nov 04 - Nov 05, 2026</td>
                  <td className="p-3 text-center font-mono font-bold">2 Days</td>
                  <td className="p-3 text-center">University Youth Cell</td>
                  <td className="p-3 text-center text-green-600 font-bold">Approved</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
