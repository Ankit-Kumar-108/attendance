"use client";

import { PageHeader } from "@/components/shared/page-header";
import { Clock, MapPin, GraduationCap } from "lucide-react";

const FACULTY_TIMETABLE: Record<string, { time: string; subject: string; year: string; room: string; type: string }[]> = {
  Monday: [
    { time: "09:00 - 10:00", subject: "Computer Networks (CS302)", year: "TE-A", room: "CR-301", type: "Theory" },
    { time: "01:00 - 03:00", subject: "CN Laboratory (CS302P)", year: "TE-A (Batch A1)", room: "Lab-4", type: "Practical" },
  ],
  Tuesday: [
    { time: "11:15 - 12:15", subject: "Computer Networks (CS302)", year: "TE-A", room: "CR-301", type: "Theory" },
    { time: "01:00 - 03:00", subject: "CN Laboratory (CS302P)", year: "TE-A (Batch A2)", room: "Lab-4", type: "Practical" },
  ],
  Wednesday: [
    { time: "10:00 - 11:00", subject: "Cybersecurity & Cryptography (CS402)", year: "BE-B", room: "CR-402", type: "Theory" },
    { time: "02:00 - 03:00", subject: "Project Mentorship", year: "BE Final Year", room: "Faculty Room", type: "Tutorial" },
  ],
  Thursday: [
    { time: "10:00 - 11:00", subject: "Computer Networks (CS302)", year: "TE-A", room: "CR-301", type: "Theory" },
    { time: "11:15 - 12:15", subject: "Cybersecurity & Cryptography (CS402)", year: "BE-B", room: "CR-402", type: "Theory" },
  ],
  Friday: [
    { time: "09:00 - 10:00", subject: "Computer Networks (CS302)", year: "TE-A", room: "CR-301", type: "Theory" },
    { time: "01:00 - 03:00", subject: "Network Security Lab (CS402P)", year: "BE-B", room: "Lab-4", type: "Practical" },
  ],
};

export default function FacultyTimetablePage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Personal Teaching Timetable"
        description="Assigned lecture slots for Prof. Anjali Verma • Total Teaching Load: 14 Hours/Week"
      />

      <div className="space-y-6">
        {Object.entries(FACULTY_TIMETABLE).map(([day, slots]) => (
          <div key={day} className="rounded-xl border bg-card p-5 shadow-sm">
            <h2 className="text-sm font-bold text-primary mb-3 uppercase tracking-wider">{day}</h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {slots.map((slot, i) => (
                <div key={i} className="rounded-lg border bg-muted/20 p-3 hover:bg-muted/40 transition">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground mb-1">
                    <Clock className="h-3.5 w-3.5 text-primary" />
                    <span>{slot.time}</span>
                  </div>
                  <h3 className="text-sm font-semibold">{slot.subject}</h3>
                  <div className="mt-2 space-y-1 text-xs text-muted-foreground">
                    <div className="flex items-center gap-1.5">
                      <GraduationCap className="h-3 w-3" />
                      <span>Class: {slot.year}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <MapPin className="h-3 w-3" />
                      <span>{slot.room} ({slot.type})</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

