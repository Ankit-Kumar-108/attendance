"use client";

import { AppSidebar } from "@/components/layout/sidebar";
import { AppHeader } from "@/components/layout/header";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-background overflow-x-hidden">
      <AppSidebar />
      <div className="min-w-0 lg:pl-64 transition-all duration-300">
        <AppHeader />
        <main className="p-4 sm:p-6">{children}</main>
      </div>
    </div>
  );
}
