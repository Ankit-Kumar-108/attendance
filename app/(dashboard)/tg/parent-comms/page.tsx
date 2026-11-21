"use client";

import { useState } from "react";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { MOCK_STUDENTS } from "@/lib/mock-data";
import {
  MessageSquare,
  Phone,
  Send,
  Calendar,
  Plus,
  CheckCircle2,
  AlertTriangle,
  UserCheck,
  FileText,
} from "lucide-react";
import { toast } from "sonner";

interface CounselingLog {
  id: string;
  studentName: string;
  parentName: string;
  date: string;
  type: "IN_PERSON" | "PHONE_CALL" | "WHATSAPP_NOTICE";
  attendanceAtMeeting: number;
  discussionNotes: string;
  actionAgreed: string;
}

export default function TGParentCommsPage() {
  const [selectedStudent, setSelectedStudent] = useState<string>("std_2");
  const [showLogModal, setShowLogModal] = useState(false);
  const [counselingNotes, setCounselingNotes] = useState("");
  const [actionAgreed, setActionAgreed] = useState("");

  const [logs, setLogs] = useState<CounselingLog[]>([
    {
      id: "log_1",
      studentName: "Pooja Patel",
      parentName: "Mr. Suresh Patel",
      date: "2026-11-10",
      type: "IN_PERSON",
      attendanceAtMeeting: 73.2,
      discussionNotes: "Informed father about frequent 1st lecture delays. Student travels 22km by state bus.",
      actionAgreed: "Parent agreed to ensure ward takes 7:15 AM bus; student committed to 100% attendance in Nov.",
    },
    {
      id: "log_2",
      studentName: "Amit Deshmukh",
      parentName: "Mrs. Sunita Deshmukh",
      date: "2026-11-08",
      type: "PHONE_CALL",
      attendanceAtMeeting: 68.0,
      discussionNotes: "Called mother regarding critical deficit (<70%). Explained detention risks for SEE exam.",
      actionAgreed: "Parent will monitor morning departure; submitting medical certificates for missed fever days.",
    },
  ]);

  const handleSendWhatsAppWarning = (studentName: string, parentPhone: string, currentRate: number) => {
    toast.success(`Official WhatsApp & SMS Attendance Deficit Warning dispatched to ${studentName}'s parent (${parentPhone})!`);
  };

  const handleSaveCounselingLog = (e: React.FormEvent) => {
    e.preventDefault();
    const st = MOCK_STUDENTS.find((s) => s.id === selectedStudent);
    if (!st || !counselingNotes) return;

    const newLog: CounselingLog = {
      id: `log_${Date.now()}`,
      studentName: st.name,
      parentName: `Parent of ${st.name}`,
      date: new Date().toISOString().split("T")[0],
      type: "IN_PERSON",
      attendanceAtMeeting: st.attendancePercentage,
      discussionNotes: counselingNotes,
      actionAgreed: actionAgreed || "Improvement commitment made.",
    };

    setLogs([newLog, ...logs]);
    toast.success(`Counseling session record logged for ${st.name}!`);
    setShowLogModal(false);
    setCounselingNotes("");
    setActionAgreed("");
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Parent Communication &amp; Mentoring Logs"
        description="Section 15.1 &amp; NBA Criterion 2.2: Systematic parent alerts, counseling records, and attendance commitments"
      >
        <Button onClick={() => setShowLogModal(true)}>
          <Plus className="mr-2 h-4 w-4" /> Log Parent Counseling Meeting
        </Button>
      </PageHeader>

      {/* Cohort Parent Directory & Deficit Dispatch */}
      <div className="rounded-2xl border bg-card p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b pb-3">
          <div>
            <h2 className="text-base font-bold">Cohort TE-A Parent Directory</h2>
            <p className="text-xs text-muted-foreground">Direct SMS / WhatsApp communication for attendance notices</p>
          </div>
          <span className="text-xs font-mono font-bold bg-primary/10 text-primary px-2.5 py-1 rounded-lg">
            Division TE-A (Dr. Rajesh Kulkarni)
          </span>
        </div>

        <div className="rounded-xl border overflow-hidden">
          <table className="w-full text-left text-xs">
            <thead className="bg-muted/40 border-b font-semibold uppercase text-muted-foreground">
              <tr>
                <th className="p-3">Student Name &amp; Roll</th>
                <th className="p-3">Parent / Guardian</th>
                <th className="p-3">Contact Number</th>
                <th className="p-3 text-center">Attendance %</th>
                <th className="p-3 text-center">Policy Status</th>
                <th className="p-3 text-right">Instant Action</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {MOCK_STUDENTS.map((s, idx) => {
                const isDeficit = s.attendancePercentage < 75;
                const parentPhone = `+91 9822${idx} 4410${idx}`;
                return (
                  <tr key={s.id} className="hover:bg-muted/20">
                    <td className="p-3">
                      <div className="font-bold text-foreground">{s.name}</div>
                      <div className="text-[10px] text-muted-foreground font-mono">{s.rollNo} • {s.enrollmentNo}</div>
                    </td>
                    <td className="p-3 text-muted-foreground">Parent of {s.name.split(" ")[0]}</td>
                    <td className="p-3 font-mono">{parentPhone}</td>
                    <td className="p-3 text-center font-mono font-bold">
                      <span className={isDeficit ? "text-destructive font-black" : "text-green-600"}>
                        {s.attendancePercentage}%
                      </span>
                    </td>
                    <td className="p-3 text-center">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold ${
                          isDeficit ? "bg-red-100 text-red-800" : "bg-green-100 text-green-800"
                        }`}
                      >
                        {isDeficit ? "Deficit Warning Queued" : "Satisfactory"}
                      </span>
                    </td>
                    <td className="p-3 text-right">
                      <Button
                        size="xs"
                        variant={isDeficit ? "destructive" : "outline"}
                        onClick={() => handleSendWhatsAppWarning(s.name, parentPhone, s.attendancePercentage)}
                      >
                        <Send className="mr-1 h-3 w-3" />
                        {isDeficit ? "Dispatch Deficit Notice" : "Send Report"}
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Counseling Meeting Records (NBA Criterion 2.2 Proof) */}
      <div className="rounded-2xl border bg-card p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b pb-3">
          <div className="flex items-center gap-2">
            <UserCheck className="h-5 w-5 text-primary" />
            <h2 className="text-base font-bold">Documented Parent Counseling Log</h2>
          </div>
          <span className="text-xs text-muted-foreground">{logs.length} Recorded Interventions</span>
        </div>

        <div className="space-y-3">
          {logs.map((log) => (
            <div key={log.id} className="rounded-xl border p-4 bg-muted/20 space-y-2 text-xs">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b pb-2">
                <div>
                  <span className="font-bold text-foreground text-sm">{log.studentName}</span>
                  <span className="text-muted-foreground ml-2">({log.parentName})</span>
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <span className="font-mono">{log.date}</span>
                  <span className="px-2 py-0.5 rounded bg-primary/10 text-primary font-bold text-[10px]">
                    {log.type.replace("_", " ")}
                  </span>
                  <span className="font-mono font-bold text-destructive">Rate: {log.attendanceAtMeeting}%</span>
                </div>
              </div>

              <div>
                <span className="font-semibold text-muted-foreground">Meeting Discussion:</span>
                <p className="text-foreground mt-0.5">{log.discussionNotes}</p>
              </div>

              <div>
                <span className="font-semibold text-primary">Agreed Action Plan / Commitment:</span>
                <p className="text-muted-foreground mt-0.5">{log.actionAgreed}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Counseling Log Modal */}
      {showLogModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="w-full max-w-lg rounded-2xl border bg-card p-6 shadow-2xl space-y-4">
            <h2 className="text-base font-bold">Record Parent Counseling Intervention</h2>
            <form onSubmit={handleSaveCounselingLog} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold mb-1">Select Student</label>
                <select
                  value={selectedStudent}
                  onChange={(e) => setSelectedStudent(e.target.value)}
                  className="w-full rounded-lg border bg-background px-3 py-2 text-xs font-medium"
                >
                  {MOCK_STUDENTS.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.rollNo}) - Current Attendance: {s.attendancePercentage}%
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold mb-1">Discussion Points &amp; Concerns Raised</label>
                <textarea
                  rows={3}
                  value={counselingNotes}
                  onChange={(e) => setCounselingNotes(e.target.value)}
                  placeholder="e.g. Discussed repeated absenteeism on Mondays; parent confirmed health issues..."
                  className="w-full rounded-lg border bg-background p-2.5 text-xs"
                  required
                />
              </div>

              <div>
                <label className="block font-semibold mb-1">Agreed Corrective Action Plan</label>
                <input
                  type="text"
                  value={actionAgreed}
                  onChange={(e) => setActionAgreed(e.target.value)}
                  placeholder="e.g. Student committed to attending all practical slots; weekly TG check-in."
                  className="w-full rounded-lg border bg-background p-2.5 text-xs"
                  required
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="outline" size="sm" onClick={() => setShowLogModal(false)}>
                  Cancel
                </Button>
                <Button type="submit" size="sm">
                  Save Intervention Record
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
