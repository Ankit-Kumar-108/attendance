"use client";

import { PageHeader } from "@/components/shared/page-header";
import { Bell, Calendar, ArrowLeftRight, CheckCircle2 } from "lucide-react";

export default function FacultyNotificationsPage() {
  const notifications = [
    {
      id: "fn_1",
      title: "Emergency Substitution Assigned for Tomorrow",
      message: "Dr. Rajesh Kulkarni (TG) has assigned you to cover Software Engineering (CS304) on Nov 14 at 11:15 AM in CR-301.",
      date: "Today, 11:30 AM",
      type: "SUBSTITUTION",
      read: false,
    },
    {
      id: "fn_2",
      title: "Faculty Leave Application Approved",
      message: "Your Duty Leave application for Nov 18-19 has been approved by Dr. Suresh Patil (HOD).",
      date: "Yesterday",
      type: "LEAVE",
      read: true,
    },
    {
      id: "fn_3",
      title: "Daily Department Closing Auto-Checkout Notice",
      message: "Your daily faculty presence on Nov 12 was automatically closed at 05:00 PM department closing time.",
      date: "2 days ago",
      type: "SYSTEM",
      read: true,
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Personal Notifications"
        description="Official alerts regarding your lectures, substitutions, presence, and approvals"
      />

      <div className="space-y-3">
        {notifications.map((n) => (
          <div
            key={n.id}
            className={`rounded-xl border p-4 transition ${
              !n.read ? "border-primary/40 bg-primary/5" : "bg-card"
            }`}
          >
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary shrink-0 mt-0.5">
                {n.type === "SUBSTITUTION" ? (
                  <ArrowLeftRight className="h-4 w-4" />
                ) : n.type === "LEAVE" ? (
                  <CheckCircle2 className="h-4 w-4 text-green-600" />
                ) : (
                  <Bell className="h-4 w-4" />
                )}
              </div>
              <div className="flex-1 space-y-1">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold">{n.title}</h3>
                  <span className="text-[11px] text-muted-foreground">{n.date}</span>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">{n.message}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

