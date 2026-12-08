"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { cn } from "@/lib/utils";
import {
  NAV_ITEMS_BY_ROLE,
  FACULTY_NAV_ITEMS,
  TG_NAV_ITEMS,
  APP_NAME,
  ROLE_LABELS,
} from "@/lib/constants";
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

const PORTAL_ROOTS = new Set(["/", "/student", "/faculty", "/tg", "/hod", "/admin"]);

function NavLink({
  item,
  collapsed,
  onNavigate,
}: {
  item: NavItem;
  collapsed: boolean;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const isActive = PORTAL_ROOTS.has(item.href)
    ? pathname === item.href
    : pathname === item.href || pathname.startsWith(item.href + "/");
  const Icon = iconMap[item.icon] || LayoutDashboard;

  return (
    <Link
      href={item.href}
      onClick={onNavigate}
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
  let role = session?.user?.role;
  if (!role) {
    if (pathname.startsWith("/student")) role = "STUDENT";
    else if (pathname.startsWith("/faculty")) role = "FACULTY";
    else if (pathname.startsWith("/tg")) role = "TG";
    else if (pathname.startsWith("/hod")) role = "HOD";
    else if (pathname.startsWith("/admin")) role = "SUPER_ADMIN";
  }

  const isTG =
    role !== "HOD" &&
    (Boolean(session?.user?.isTG) || role === "TG" || pathname.startsWith("/tg"));

  const navSections: { label?: string; items: NavItem[] }[] = [];
  if (role === "FACULTY" || role === "TG") {
    navSections.push({ label: "Teaching", items: FACULTY_NAV_ITEMS });
    if (isTG) {
      navSections.push({ label: "Teacher Guardian", items: TG_NAV_ITEMS });
    }
  } else if (role === "HOD") {
    navSections.push({ label: "Department (HOD)", items: NAV_ITEMS_BY_ROLE.HOD });
    navSections.push({
      label: "My Teaching",
      items: FACULTY_NAV_ITEMS.map((item) =>
        item.href === "/faculty" ? { ...item, title: "Teaching Hub" } : item
      ),
    });
  } else if (role) {
    navSections.push({ items: NAV_ITEMS_BY_ROLE[role] });
  }

  const roleSubtitle =
    role === "FACULTY" && isTG ? ROLE_LABELS.TG : role ? ROLE_LABELS[role] : "";

  const sidebarContent = (
    <div className="flex h-full flex-col">
      {/* Logo */}
      <div className={cn("flex h-16 items-center border-b px-4", collapsed && "justify-center px-2")}>
        {!collapsed ? (
          <Link href="/" onClick={() => setMobileOpen(false)} className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
              <CalendarCheck className="h-4 w-4 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-sm font-bold">{APP_NAME}</h1>
              <p className="text-[10px] text-muted-foreground">{roleSubtitle}</p>
            </div>
          </Link>
        ) : (
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
            <CalendarCheck className="h-4 w-4 text-primary-foreground" />
          </div>
        )}
      </div>

      {/* Nav Items */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        {navSections.map((section, idx) => (
          <div key={section.label || idx} className="space-y-1">
            {section.label && !collapsed && (
              <p className="px-3 pb-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                {section.label}
              </p>
            )}
            {section.items.map((item) => (
              <NavLink
                key={item.href}
                item={item}
                collapsed={collapsed}
                onNavigate={() => setMobileOpen(false)}
              />
            ))}
          </div>
        ))}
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
        aria-label="Toggle navigation menu"
        className="fixed left-3 top-3.5 z-40 lg:hidden"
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
          "fixed left-0 top-0 z-50 h-screen border-r bg-card transition-all duration-300 lg:z-40",
          collapsed ? "w-16" : "w-64",
          mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        )}
      >
        {sidebarContent}
      </aside>
    </>
  );
}

