"use client";

import { useState } from "react";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Plus, ArrowLeftRight, Send } from "lucide-react";
import { toast } from "sonner";

export default function TGSubstitutionsManagementPage() {
  const [showModal, setShowModal] = useState(false);
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [lecture, setLecture] = useState("Operating Systems (10:00 AM)");
  const [substituteFaculty, setSubstituteFaculty] = useState("Prof. Anjali Verma");
  const [reason, setReason] = useState("");
  const [type, setType] = useState<"PLANNED" | "EMERGENCY">("PLANNED");

  const [substitutions, setSubstitutions] = useState([
    {
      id: "sub_1",
      date: "2026-11-13",
      lecture: "Machine Learning (02:00 PM)",
      regularFaculty: "Prof. Deepa Iyer",
      substituteFaculty: "Dr. Rajesh Kulkarni",
      reason: "On approved duty leave",
      type: "PLANNED",
      status: "APPROVED",
    },
    {
      id: "sub_2",
      date: "2026-11-14",
      lecture: "Software Engineering (11:15 AM)",
      regularFaculty: "Prof. Manish Shinde",
      substituteFaculty: "Prof. Anjali Verma",
      reason: "Emergency medical appointment",
      type: "EMERGENCY",
      status: "PENDING",
    },
  ]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newSub = {
      id: `sub_${Date.now()}`,
      date,
      lecture,
      regularFaculty: "Dr. Rajesh Kulkarni",
      substituteFaculty,
      reason,
      type,
      status: "APPROVED",
    };
    setSubstitutions([newSub, ...substitutions]);
    toast.success("Substitute faculty successfully authorized! Classroom QR will recognize the substitute.");
    setShowModal(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Substitute Faculty Management"
        description="Section 11.1: Teacher Guardian authorizes substitute faculty for assigned cohort (Third Year TE-A)"
      >
        <Button onClick={() => setShowModal(true)}>
          <Plus className="mr-2 h-4 w-4" /> Assign Substitute Faculty
        </Button>
      </PageHeader>

      <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b bg-muted/40 text-xs font-semibold uppercase text-muted-foreground">
              <tr>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Scheduled Lecture</th>
                <th className="px-4 py-3">Original Faculty</th>
                <th className="px-4 py-3">Authorized Substitute</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Reason</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {substitutions.map((sub) => (
                <tr key={sub.id} className="hover:bg-muted/30 transition">
                  <td className="px-4 py-3 font-medium text-xs">{sub.date}</td>
                  <td className="px-4 py-3 font-semibold text-xs">{sub.lecture}</td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">{sub.regularFaculty}</td>
                  <td className="px-4 py-3 text-xs font-medium text-primary">{sub.substituteFaculty}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      sub.type === "EMERGENCY" ? "bg-red-100 text-red-700" : "bg-blue-100 text-blue-700"
                    }`}>
                      {sub.type}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">{sub.reason}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={sub.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-2xl border bg-card p-6 shadow-xl">
            <h3 className="text-lg font-bold">Assign Substitute Faculty</h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              Authorized substitute will be verified when scanning the classroom QR
            </p>

            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium mb-1">Date</label>
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full rounded-lg border bg-background px-3 py-2 text-sm"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Type</label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value as "PLANNED" | "EMERGENCY")}
                    className="w-full rounded-lg border bg-background px-3 py-2 text-sm"
                  >
                    <option value="PLANNED">Planned Substitution</option>
                    <option value="EMERGENCY">Emergency Substitution</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">Target Lecture Slot</label>
                <select
                  value={lecture}
                  onChange={(e) => setLecture(e.target.value)}
                  className="w-full rounded-lg border bg-background px-3 py-2 text-sm"
                >
                  <option value="Computer Networks (09:00 AM)">Computer Networks (09:00 AM - 10:00 AM)</option>
                  <option value="Operating Systems (10:00 AM)">Operating Systems (10:00 AM - 11:00 AM)</option>
                  <option value="Software Engineering (11:15 AM)">Software Engineering (11:15 AM - 12:15 PM)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">Substitute Faculty Member</label>
                <select
                  value={substituteFaculty}
                  onChange={(e) => setSubstituteFaculty(e.target.value)}
                  className="w-full rounded-lg border bg-background px-3 py-2 text-sm"
                >
                  <option value="Prof. Anjali Verma">Prof. Anjali Verma (Assistant Professor)</option>
                  <option value="Prof. Manish Shinde">Prof. Manish Shinde (Assistant Professor)</option>
                  <option value="Dr. Suresh Patil">Dr. Suresh Patil (Professor &amp; HOD)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">Reason for Substitution</label>
                <textarea
                  rows={2}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Official institutional justification..."
                  className="w-full rounded-lg border bg-background px-3 py-2 text-sm"
                  required
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t">
                <Button type="button" variant="outline" onClick={() => setShowModal(false)}>
                  Cancel
                </Button>
                <Button type="submit">
                  <Send className="mr-2 h-4 w-4" /> Authorize Substitute
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

