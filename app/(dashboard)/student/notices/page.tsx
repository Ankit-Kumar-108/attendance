"use client";

import { PageHeader } from "@/components/shared/page-header";
import { MOCK_NOTICES } from "@/lib/mock-data";
import { Bell, Calendar, User, ShieldAlert } from "lucide-react";

export default function StudentNoticesPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Department Notices &amp; Circulars"
        description="Official academic communications, attendance warnings, and event notices"
      />

      <div className="space-y-4">
        {MOCK_NOTICES.map((notice) => (
          <div
            key={notice.id}
            className={`rounded-xl border p-5 shadow-sm transition ${
              notice.important
                ? "border-destructive/30 bg-destructive/5 dark:bg-destructive/10"
                : "bg-card"
            }`}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  {notice.important ? (
                    <span className="flex items-center gap-1 rounded bg-destructive px-2 py-0.5 text-[10px] font-bold uppercase text-destructive-foreground">
                      <ShieldAlert className="h-3 w-3" /> Mandatory Action
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 rounded bg-primary/10 px-2 py-0.5 text-[10px] font-semibold text-primary">
                      General Circular
                    </span>
                  )}
                  <span className="text-xs text-muted-foreground flex items-center gap-1">
                    <Calendar className="h-3 w-3" /> {notice.date}
                  </span>
                </div>
                <h3 className="text-base font-bold text-foreground pt-1">{notice.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed pt-1">
                  {notice.content}
                </p>
              </div>
              <div className="text-right shrink-0">
                <div className="text-xs font-medium text-muted-foreground flex items-center gap-1">
                  <User className="h-3.5 w-3.5" />
                  <span>{notice.sender}</span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

