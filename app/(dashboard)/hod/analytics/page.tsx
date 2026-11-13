"use client";

import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { TrendingUp, Users, CalendarCheck, Award } from "lucide-react";

export default function HODAnalyticsPage() {
  const trends = [
    { week: "Week 1 (Aug)", attendance: "91.2%", lecturesConducted: 42 },
    { week: "Week 5 (Sep)", attendance: "88.6%", lecturesConducted: 44 },
    { week: "Week 9 (Oct)", attendance: "85.4%", lecturesConducted: 43 },
    { week: "Week 13 (Nov)", attendance: "88.2%", lecturesConducted: 45 },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Department Academic &amp; Attendance Analytics"
        description="Term Trends: Comparative attendance patterns across 300 students and 5 engineering faculty"
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Average Monthly Rate"
          value="88.3%"
          description="Consistent term trend"
          icon={TrendingUp}
          trend={{ value: 2.1, isPositive: true }}
        />
        <StatCard
          title="Top Performing Cohort"
          value="FE (91.8%)"
          description="First Year Division"
          icon={Award}
        />
        <StatCard
          title="Total Lectures Logged"
          value="542 Slots"
          description="98.2% on-time start rate"
          icon={CalendarCheck}
        />
        <StatCard
          title="Deficit Population"
          value="14 / 300"
          description="4.6% of registered students"
          icon={Users}
        />
      </div>

      <div className="rounded-xl border bg-card p-6 shadow-sm space-y-4">
        <h2 className="text-base font-semibold">Weekly Attendance Trend Analysis</h2>
        <div className="space-y-3">
          {trends.map((t, idx) => (
            <div key={idx} className="flex items-center justify-between border-b pb-3 last:border-0 last:pb-0">
              <div>
                <div className="font-semibold text-sm">{t.week}</div>
                <div className="text-xs text-muted-foreground">{t.lecturesConducted} Teaching Sessions Conducted</div>
              </div>
              <div className="text-right">
                <span className="text-lg font-bold font-mono text-primary">{t.attendance}</span>
                <div className="text-[10px] text-green-600 font-medium">Above 75% Baseline</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

