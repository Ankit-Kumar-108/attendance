"use client";

import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Plus, Edit2, Clock } from "lucide-react";
import { toast } from "sonner";

export default function HODMasterTimetablePage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Department Master Timetable"
        description="Section 12: Configure regular lecture schedules, room assignments, and academic timetables across FE, SE, TE, and BE"
      >
        <Button onClick={() => toast.info("Master Timetable slot builder active")}>
          <Plus className="mr-2 h-4 w-4" /> Add Schedule Slot
        </Button>
      </PageHeader>

      <div className="rounded-xl border bg-card p-6 shadow-sm space-y-4">
        <h2 className="text-base font-semibold">Active Department Master Timetable Matrix</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b bg-muted/40 font-semibold uppercase text-muted-foreground">
              <tr>
                <th className="px-3 py-2.5">Time</th>
                <th className="px-3 py-2.5">First Year (FE)</th>
                <th className="px-3 py-2.5">Second Year (SE)</th>
                <th className="px-3 py-2.5">Third Year (TE)</th>
                <th className="px-3 py-2.5">Final Year (BE)</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              <tr className="hover:bg-muted/20">
                <td className="px-3 py-3 font-mono font-medium">09:00 - 10:00</td>
                <td className="px-3 py-3">Engineering Math-I (CR-101)</td>
                <td className="px-3 py-3">Data Structures (CR-201)</td>
                <td className="px-3 py-3 font-semibold text-primary">Computer Networks (CR-301)</td>
                <td className="px-3 py-3">Distributed Systems (CR-401)</td>
              </tr>
              <tr className="hover:bg-muted/20">
                <td className="px-3 py-3 font-mono font-medium">10:00 - 11:00</td>
                <td className="px-3 py-3">Basic Electrical Engg (CR-101)</td>
                <td className="px-3 py-3">Digital Logic Design (CR-201)</td>
                <td className="px-3 py-3 font-semibold text-primary">Operating Systems (CR-301)</td>
                <td className="px-3 py-3">Cloud Computing (CR-401)</td>
              </tr>
              <tr className="hover:bg-muted/20">
                <td className="px-3 py-3 font-mono font-medium">11:15 - 12:15</td>
                <td className="px-3 py-3">Applied Physics (CR-101)</td>
                <td className="px-3 py-3">Discrete Math (CR-201)</td>
                <td className="px-3 py-3 font-semibold text-primary">Software Engineering (CR-301)</td>
                <td className="px-3 py-3">Cybersecurity (CR-401)</td>
              </tr>
              <tr className="hover:bg-muted/20">
                <td className="px-3 py-3 font-mono font-medium">01:00 - 03:00</td>
                <td className="px-3 py-3">Physics Lab (Lab-1)</td>
                <td className="px-3 py-3">DSA Lab (Lab-2)</td>
                <td className="px-3 py-3 font-semibold text-primary">CN / OS Laboratory (Lab-3 &amp; 4)</td>
                <td className="px-3 py-3">BE Capstone Project (Lab-5)</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

