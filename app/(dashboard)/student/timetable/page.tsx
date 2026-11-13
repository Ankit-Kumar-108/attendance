"use client";

import { PageHeader } from "@/components/shared/page-header";
import { Clock, MapPin, User } from "lucide-react";

const WEEKDAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

const TIMETABLE_DATA: Record<string, { time: string; subject: string; faculty: string; room: string; type: string }[]> = {
  Monday: [
    { time: "09:00 - 10:00", subject: "Computer Networks (CS302)", faculty: "Prof. Anjali Verma", room: "CR-301", type: "Theory" },
    { time: "10:00 - 11:00", subject: "Operating Systems (CS303)", faculty: "Dr. Rajesh Kulkarni", room: "CR-301", type: "Theory" },
    { time: "11:15 - 12:15", subject: "Software Engineering (CS304)", faculty: "Prof. Manish Shinde", room: "CR-301", type: "Theory" },
    { time: "01:00 - 03:00", subject: "CN Laboratory (CS302P)", faculty: "Prof. Anjali Verma", room: "Lab-4", type: "Practical" },
  ],
  Tuesday: [
    { time: "09:00 - 10:00", subject: "Machine Learning (CS306)", faculty: "Prof. Deepa Iyer", room: "CR-301", type: "Theory" },
    { time: "10:00 - 11:00", subject: "Database Systems (CS301)", faculty: "Dr. Suresh Patil", room: "CR-301", type: "Theory" },
    { time: "11:15 - 12:15", subject: "Computer Networks (CS302)", faculty: "Prof. Anjali Verma", room: "CR-301", type: "Theory" },
    { time: "01:00 - 03:00", subject: "OS Laboratory (CS303P)", faculty: "Dr. Rajesh Kulkarni", room: "Lab-3", type: "Practical" },
  ],
  Wednesday: [
    { time: "09:00 - 10:00", subject: "Operating Systems (CS303)", faculty: "Dr. Rajesh Kulkarni", room: "CR-301", type: "Theory" },
    { time: "10:00 - 11:00", subject: "Software Engineering (CS304)", faculty: "Prof. Manish Shinde", room: "CR-301", type: "Theory" },
    { time: "11:15 - 12:15", subject: "Machine Learning (CS306)", faculty: "Prof. Deepa Iyer", room: "CR-301", type: "Theory" },
    { time: "01:00 - 02:00", subject: "Open Elective / Tutorial", faculty: "Dept Faculty", room: "CR-301", type: "Tutorial" },
  ],
  Thursday: [
    { time: "09:00 - 10:00", subject: "Database Systems (CS301)", faculty: "Dr. Suresh Patil", room: "CR-301", type: "Theory" },
    { time: "10:00 - 11:00", subject: "Computer Networks (CS302)", faculty: "Prof. Anjali Verma", room: "CR-301", type: "Theory" },
    { time: "11:15 - 12:15", subject: "Operating Systems (CS303)", faculty: "Dr. Rajesh Kulkarni", room: "CR-301", type: "Theory" },
    { time: "01:00 - 03:00", subject: "DBMS Laboratory (CS301P)", faculty: "Dr. Suresh Patil", room: "Lab-2", type: "Practical" },
  ],
  Friday: [
    { time: "09:00 - 10:00", subject: "Computer Networks (CS302)", faculty: "Prof. Anjali Verma", room: "CR-301", type: "Theory" },
    { time: "10:00 - 11:00", subject: "Operating Systems (CS303)", faculty: "Dr. Rajesh Kulkarni", room: "CR-301", type: "Theory" },
    { time: "11:15 - 12:15", subject: "Software Engineering (CS304)", faculty: "Prof. Manish Shinde", room: "CR-301", type: "Theory" },
    { time: "01:00 - 03:00", subject: "Mini Project Review / Seminar", faculty: "TG Committee", room: "CR-301", type: "Seminar" },
  ],
};

export default function StudentTimetablePage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Academic Timetable"
        description="Third Year Computer Engineering (TE - Division A) • Semester V"
      />

      <div className="space-y-6">
        {WEEKDAYS.map((day) => (
          <div key={day} className="rounded-xl border bg-card p-5 shadow-sm">
            <h2 className="text-sm font-bold text-primary mb-3 uppercase tracking-wider">{day}</h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {TIMETABLE_DATA[day].map((slot, i) => (
                <div key={i} className="rounded-lg border bg-muted/20 p-3 hover:bg-muted/40 transition">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground mb-1">
                    <Clock className="h-3.5 w-3.5 text-primary" />
                    <span>{slot.time}</span>
                  </div>
                  <h3 className="text-sm font-semibold">{slot.subject}</h3>
                  <div className="mt-2 space-y-1 text-xs text-muted-foreground">
                    <div className="flex items-center gap-1.5">
                      <User className="h-3 w-3" />
                      <span>{slot.faculty}</span>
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

