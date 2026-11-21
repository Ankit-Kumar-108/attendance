"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { cn } from "@/lib/utils";
import { NAV_ITEMS_BY_ROLE, APP_NAME, ROLE_LABELS } from "@/lib/constants";
import type { Role, NavItem } from "@/lib/types";
import {
  LayoutDashboard, CalendarCheck, Calendar, BarChart3, CalendarOff,
  FileEdit, Clock, Bell, User, Users, ClipboardCheck, ArrowLeftRight,
  PenTool, AlertTriangle, TrendingDown, BookOpen, GitBranch,
  GraduationCap, Settings, FileBarChart, Shield, PieChart,
  Building2, Layers, Cpu, QrCode, Smartphone, RefreshCw,
  ShieldAlert, HardDrive, Cog, ScrollText, LogOut, ChevronLeft,
  Clock3, Menu, MessageSquare, FileCheck, Award, FileX, Upload,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";

// Icon map for dynamic icon rendering
const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  LayoutDashboard, CalendarCheck, Calendar, BarChart3, CalendarOff,
  FileEdit, Clock, Bell, User, Users, ClipboardCheck, ArrowLeftRight,
  PenTool, AlertTriangle, TrendingDown, BookOpen, GitBranch,
  GraduationCap, Settings, FileBarChart, Shield, PieChart,
  Building2, Layers, Cpu, QrCode, Smartphone, RefreshCw,
  ShieldAlert, HardDrive, Cog, ScrollText, Clock3,
  MessageSquare, FileCheck, Award, FileX, Upload,
};

function NavLink({ item, collapsed }: { item: NavItem; collapsed: boolean }) {
  const pathname = usePathname();
  const isActive = pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href + "/"));
  const Icon = iconMap[item.icon] || LayoutDashboard;

  return (
    <Link
      href={item.href}
      className={cn(
        "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
        isActive
          ? "bg-primary text-primary-foreground"
          : "text-muted-foreground hover:bg-accent hover:text-accent-foreground",
        collapsed && "justify-center px-2"
      )}
      title={collapsed ? item.title : undefined}
    >
      <Icon className="h-4 w-4 shrink-0" />
      {!collapsed && <span className="truncate">{item.title}</span>}
      {!collapsed && item.badge && item.badge > 0 && (
        <span className="ml-auto flex h-5 w-5 items-center justify-center rounded-full bg-destructive text-[10px] font-bold text-destructive-foreground">
          {item.badge}
        </span>
      )}
    </Link>
  );
}

export function AppSidebar() {
  const { data: session } = useSession();
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  // Read role from session or infer from URL route to avoid flicker
  let role = (session?.user as { role?: Role })?.role;
  if (!role) {
    if (pathname.startsWith("/student")) role = "STUDENT";
    else if (pathname.startsWith("/faculty")) role = "FACULTY";
    else if (pathname.startsWith("/tg")) role = "TG";
    else if (pathname.startsWith("/hod")) role = "HOD";
    else if (pathname.startsWith("/admin")) role = "SUPER_ADMIN";
    else if (pathname.startsWith("/parent")) role = "PARENT";
  }
  const navItems = role ? NAV_ITEMS_BY_ROLE[role] : [];

  const sidebarContent = (
    <div className="flex h-full flex-col">
      {/* Logo */}
      <div className={cn("flex h-16 items-center border-b px-4", collapsed && "justify-center px-2")}>
        {!collapsed ? (
          <Link href="/" className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
              <CalendarCheck className="h-4 w-4 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-sm font-bold">{APP_NAME}</h1>
              <p className="text-[10px] text-muted-foreground">
                {role ? ROLE_LABELS[role] : ""}
              </p>
            </div>
          </Link>
        ) : (
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
            <CalendarCheck className="h-4 w-4 text-primary-foreground" />
          </div>
        )}
      </div>

      {/* Nav Items */}
      <nav className="flex-1 overflow-y-auto px-3 py-4">
        <div className="space-y-1">
          {navItems.map((item) => (
            <NavLink key={item.href} item={item} collapsed={collapsed} />
          ))}
        </div>
      </nav>

      {/* Footer */}
      <div className="border-t p-3">
        <div className={cn("flex items-center gap-3", collapsed && "justify-center")}>
          {!collapsed && (
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{session?.user?.name}</p>
              <p className="text-xs text-muted-foreground truncate">{session?.user?.email}</p>
            </div>
          )}
          <Button
            variant="ghost"
            size="icon"
            onClick={() => signOut({ callbackUrl: "/login" })}
            title="Sign out"
            className="shrink-0"
          >
            <LogOut className="h-4 w-4" />
          </Button>
        </div>

        <Button
          variant="ghost"
          size="sm"
          onClick={() => setCollapsed(!collapsed)}
          className={cn("mt-2 w-full", collapsed && "px-0")}
        >
          <ChevronLeft className={cn("h-4 w-4 transition-transform", collapsed && "rotate-180")} />
          {!collapsed && <span className="ml-2">Collapse</span>}
        </Button>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile toggle */}
      <Button
        variant="ghost"
        size="icon"
        className="fixed left-4 top-4 z-50 lg:hidden"
        onClick={() => setMobileOpen(!mobileOpen)}
      >
        <Menu className="h-5 w-5" />
      </Button>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed left-0 top-0 z-40 h-screen border-r bg-card transition-all duration-300",
          collapsed ? "w-16" : "w-64",
          mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        )}
      >
        {sidebarContent}
      </aside>
    </>
  );
}

