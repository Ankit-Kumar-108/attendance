"use client";

import { useState } from "react";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { BookOpen, Download, CheckCircle2, Sparkles, Award, FileText } from "lucide-react";
import { toast } from "sonner";

export default function FacultyCourseFilePage() {
  const [courses] = useState([
    {
      code: "CS302",
      name: "Computer Networks",
      year: "TE (Third Year)",
      totalPlanned: 42,
      conducted: 32,
      completionRate: 76.2,
      coCovered: "CO1, CO2, CO3",
      lastTopic: "Spanning Tree Protocol (STP) & Rapid STP convergence",
      units: [
        { name: "Unit 1: Introduction to Physical & Data Link Layer", planned: 8, taken: 8, status: "COMPLETED" },
        { name: "Unit 2: MAC Sublayer & Error Handling", planned: 8, taken: 8, status: "COMPLETED" },
        { name: "Unit 3: Data Link Layer Protocols & Ethernet LANs", planned: 10, taken: 9, status: "IN_PROGRESS" },
        { name: "Unit 4: Network Layer & Routing Algorithms", planned: 8, taken: 5, status: "IN_PROGRESS" },
        { name: "Unit 5: Transport Layer Protocols (TCP/UDP)", planned: 8, taken: 2, status: "SCHEDULED" },
      ],
    },
    {
      code: "CS302P",
      name: "CN Laboratory",
      year: "TE (Third Year Lab)",
      totalPlanned: 15,
      conducted: 12,
      completionRate: 80.0,
      coCovered: "CO2, CO4",
      lastTopic: "Wireshark Packet Analysis & Subnetting simulation on Cisco Packet Tracer",
      units: [
        { name: "Lab Experiment 1-4: Basic Socket Programming", planned: 4, taken: 4, status: "COMPLETED" },
        { name: "Lab Experiment 5-8: Packet Sniffing & Wireshark", planned: 4, taken: 4, status: "COMPLETED" },
        { name: "Lab Experiment 9-12: Routing Simulation (OSPF/RIP)", planned: 4, taken: 4, status: "COMPLETED" },
        { name: "Lab Experiment 13-15: Final Capstone Mini-Project", planned: 3, taken: 0, status: "SCHEDULED" },
      ],
    },
  ]);

  const handleExportCourseFile = (courseCode: string) => {
    toast.success(`Exporting official NBA Course File for ${courseCode} (PDF / CSV)...`);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Faculty Course File &amp; Syllabus Progress"
        description="Section 10.9 &amp; NBA Criterion 2.6: Track lecture-by-lecture syllabus coverage, Course Outcome (CO) attainment, and teaching registers"
      >
        <Button onClick={() => handleExportCourseFile("CS302")}>
          <Download className="mr-2 h-4 w-4" /> Export NBA Course Register
        </Button>
      </PageHeader>

      <div className="rounded-xl border border-primary/20 bg-primary/5 p-4 flex items-center justify-between text-xs text-muted-foreground">
        <div className="flex items-center gap-2 text-primary font-semibold">
          <Award className="h-4 w-4" />
          <span>Statutory Accreditation Mandate:</span>
        </div>
        <p className="max-w-2xl text-[11px] leading-relaxed">
          Daily attendance events recorded during active lectures automatically sync with the respective syllabus unit to maintain an un-tampered record of hours conducted per AICTE and university norms.
        </p>
      </div>

      {courses.map((course) => (
        <div key={course.code} className="rounded-2xl border bg-card p-6 shadow-sm space-y-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b pb-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-bold bg-primary/10 text-primary px-2.5 py-0.5 rounded-lg">
                  {course.code}
                </span>
                <h2 className="text-base font-bold">{course.name}</h2>
              </div>
              <p className="text-xs text-muted-foreground mt-0.5">
                {course.year} • Addressed Outcomes: <strong className="text-foreground">{course.coCovered}</strong>
              </p>
            </div>

            <div className="flex items-center gap-4">
              <div className="text-right">
                <div className="text-xs text-muted-foreground">Syllabus Completion</div>
                <div className="text-lg font-black font-mono text-primary">{course.completionRate}%</div>
              </div>
              <Button size="xs" variant="outline" onClick={() => handleExportCourseFile(course.code)}>
                <FileText className="mr-1.5 h-3.5 w-3.5" /> Course File PDF
              </Button>
            </div>
          </div>

          {/* Unit Progress Breakdown Table */}
          <div className="rounded-xl border overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead className="bg-muted/40 border-b font-semibold uppercase text-muted-foreground">
                <tr>
                  <th className="p-3">Syllabus Module / Unit</th>
                  <th className="p-3 text-center">Planned Hours</th>
                  <th className="p-3 text-center">Actual Hours Conducted</th>
                  <th className="p-3 text-center">Unit Progress</th>
                  <th className="p-3 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {course.units.map((u, i) => {
                  const pct = Math.round((u.taken / u.planned) * 100);
                  return (
                    <tr key={i} className="hover:bg-muted/20">
                      <td className="p-3 font-medium text-foreground">{u.name}</td>
                      <td className="p-3 text-center font-mono">{u.planned} Hrs</td>
                      <td className="p-3 text-center font-mono font-bold">{u.taken} Hrs</td>
                      <td className="p-3 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <div className="w-24 h-2 rounded-full bg-muted overflow-hidden">
                            <div
                              className="h-full bg-primary rounded-full"
                              style={{ width: `${Math.min(pct, 100)}%` }}
                            />
                          </div>
                          <span className="font-mono text-[10px] text-muted-foreground">{pct}%</span>
                        </div>
                      </td>
                      <td className="p-3 text-center">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold ${
                            u.status === "COMPLETED"
                              ? "bg-green-100 text-green-800 dark:bg-green-950/40 dark:text-green-300"
                              : u.status === "IN_PROGRESS"
                              ? "bg-blue-100 text-blue-800 dark:bg-blue-950/40 dark:text-blue-300"
                              : "bg-muted text-muted-foreground"
                          }`}
                        >
                          {u.status}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ))}
    </div>
  );
}
