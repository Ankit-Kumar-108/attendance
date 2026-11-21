// ============================================
// Application Constants
// ============================================

import type { Role, NavItem } from "./types";

export const APP_NAME = "AttendEase";
export const APP_DESCRIPTION = "Department Attendance & Academic Monitoring System";

// Role display names
export const ROLE_LABELS: Record<Role, string> = {
  STUDENT: "Student",
  FACULTY: "Faculty",
  TG: "Teacher Guardian",
  HOD: "Head of Department",
  SUPER_ADMIN: "Super Admin",
  PARENT: "Parent / Guardian",
};

// Role-based home routes
export const ROLE_HOME_ROUTES: Record<Role, string> = {
  STUDENT: "/student",
  FACULTY: "/faculty",
  TG: "/tg",
  HOD: "/hod",
  SUPER_ADMIN: "/admin",
  PARENT: "/parent",
};

// Days of week
export const DAYS_OF_WEEK = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
] as const;

// Attendance status colors
export const ATTENDANCE_STATUS_COLORS: Record<string, string> = {
  PRESENT: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
  LATE: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200",
  ABSENT: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
  APPROVED_LEAVE: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
  EXEMPTED: "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200",
  PENDING_SYNC: "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200",
  PENDING_REVIEW: "bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200",
  REJECTED: "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200",
};

// Leave status colors
export const LEAVE_STATUS_COLORS: Record<string, string> = {
  PENDING_TG: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200",
  PENDING_HOD: "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200",
  APPROVED: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
  REJECTED: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
  CANCELLED: "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200",
};

// Teaching session status colors
export const SESSION_STATUS_COLORS: Record<string, string> = {
  SCHEDULED: "bg-blue-100 text-blue-800",
  IN_PROGRESS: "bg-cyan-100 text-cyan-800",
  COMPLETED: "bg-green-100 text-green-800",
  LATE_START: "bg-yellow-100 text-yellow-800",
  AUTO_CLOSED: "bg-orange-100 text-orange-800",
  MISSED: "bg-red-100 text-red-800",
  MANUAL_OVERRIDE: "bg-purple-100 text-purple-800",
  CANCELLED: "bg-gray-100 text-gray-800",
};

// Leave types
export const LEAVE_TYPE_LABELS: Record<string, string> = {
  SICK: "Sick Leave",
  CASUAL: "Casual Leave",
  EARNED: "Earned Leave",
  DUTY: "Duty Leave",
  MATERNITY: "Maternity Leave",
  PATERNITY: "Paternity Leave",
  OTHER: "Other",
};

// Navigation items per role
export const STUDENT_NAV_ITEMS: NavItem[] = [
  { title: "Dashboard", href: "/student", icon: "LayoutDashboard" },
  { title: "Attendance", href: "/student/attendance", icon: "CalendarCheck" },
  { title: "Monthly View", href: "/student/attendance/monthly", icon: "Calendar" },
  { title: "Semester Report", href: "/student/attendance/semester", icon: "BarChart3" },
  { title: "Hall Ticket", href: "/student/hall-ticket", icon: "GraduationCap" },
  { title: "Leave", href: "/student/leave", icon: "CalendarOff" },
  { title: "Corrections", href: "/student/corrections", icon: "FileEdit" },
  { title: "Timetable", href: "/student/timetable", icon: "Clock" },
  { title: "Notices", href: "/student/notices", icon: "Bell" },
  { title: "Profile", href: "/student/profile", icon: "User" },
];

export const FACULTY_NAV_ITEMS: NavItem[] = [
  { title: "Dashboard", href: "/faculty", icon: "LayoutDashboard" },
  { title: "Timetable", href: "/faculty/timetable", icon: "Clock" },
  { title: "Course File & NBA", href: "/faculty/course-file", icon: "BookOpen" },
  { title: "Leave", href: "/faculty/leave", icon: "CalendarOff" },
  { title: "Substitutions", href: "/faculty/substitutions", icon: "ArrowLeftRight" },
  { title: "Manual Lecture", href: "/faculty/manual-lecture", icon: "PenTool" },
  { title: "Notifications", href: "/faculty/notifications", icon: "Bell" },
  { title: "Profile", href: "/faculty/profile", icon: "User" },
];

export const TG_NAV_ITEMS: NavItem[] = [
  { title: "Dashboard", href: "/tg", icon: "LayoutDashboard" },
  { title: "Students", href: "/tg/students", icon: "Users" },
  { title: "Attendance", href: "/tg/attendance", icon: "CalendarCheck" },
  { title: "Leave Approvals", href: "/tg/leave-approvals", icon: "ClipboardCheck" },
  { title: "Corrections", href: "/tg/corrections", icon: "FileEdit" },
  { title: "Parent Comms", href: "/tg/parent-comms", icon: "MessageSquare" },
  { title: "Condonations", href: "/tg/condonation", icon: "FileCheck" },
  { title: "Substitutions", href: "/tg/substitutions", icon: "ArrowLeftRight" },
  { title: "Timetable", href: "/tg/timetable", icon: "Clock" },
  { title: "Missed Lectures", href: "/tg/missed-lectures", icon: "AlertTriangle" },
  { title: "Attendance Deficit", href: "/tg/attendance-deficit", icon: "TrendingDown" },
];

export const HOD_NAV_ITEMS: NavItem[] = [
  { title: "Dashboard", href: "/hod", icon: "LayoutDashboard" },
  { title: "Faculty", href: "/hod/faculty", icon: "Users" },
  { title: "Faculty Attendance", href: "/hod/faculty/attendance", icon: "CalendarCheck" },
  { title: "Teaching Register", href: "/hod/faculty/teaching-register", icon: "BookOpen" },
  { title: "Allocations", href: "/hod/faculty/allocations", icon: "GitBranch" },
  { title: "Student Attendance", href: "/hod/students/attendance", icon: "GraduationCap" },
  { title: "Timetable", href: "/hod/timetable", icon: "Clock" },
  { title: "Academic Calendar", href: "/hod/academic-calendar", icon: "Calendar" },
  { title: "Leave Approvals", href: "/hod/leave-approvals", icon: "ClipboardCheck" },
  { title: "Corrections", href: "/hod/corrections", icon: "FileEdit" },
  { title: "Substitutions", href: "/hod/substitutions", icon: "ArrowLeftRight" },
  { title: "Half-Day Approvals", href: "/hod/half-day-approvals", icon: "Clock3" },
  { title: "Policies", href: "/hod/policies", icon: "Settings" },
  { title: "Accreditation", href: "/hod/accreditation", icon: "Award" },
  { title: "Detention List", href: "/hod/detention-list", icon: "FileX" },
  { title: "Reports", href: "/hod/reports", icon: "FileBarChart" },
  { title: "Security", href: "/hod/security", icon: "Shield" },
  { title: "Analytics", href: "/hod/analytics", icon: "PieChart" },
];

export const ADMIN_NAV_ITEMS: NavItem[] = [
  { title: "Dashboard", href: "/admin", icon: "LayoutDashboard" },
  { title: "Users", href: "/admin/users", icon: "Users" },
  { title: "Bulk Import", href: "/admin/bulk-import", icon: "Upload" },
  { title: "Departments", href: "/admin/departments", icon: "Building2" },
  { title: "Academic Years", href: "/admin/academic-years", icon: "GraduationCap" },
  { title: "Batches", href: "/admin/batches", icon: "Layers" },
  { title: "Subjects", href: "/admin/subjects", icon: "BookOpen" },
  { title: "Hardware", href: "/admin/hardware", icon: "Cpu" },
  { title: "QR Locations", href: "/admin/qr-locations", icon: "QrCode" },
  { title: "Devices", href: "/admin/devices", icon: "Smartphone" },
  { title: "Sync Monitor", href: "/admin/sync", icon: "RefreshCw" },
  { title: "Security", href: "/admin/security", icon: "ShieldAlert" },
  { title: "Backups", href: "/admin/backups", icon: "HardDrive" },
  { title: "System Config", href: "/admin/system", icon: "Cog" },
  { title: "Audit Log", href: "/admin/audit-log", icon: "ScrollText" },
];

export const PARENT_NAV_ITEMS: NavItem[] = [
  { title: "Parent Portal", href: "/parent", icon: "LayoutDashboard" },
  { title: "Daily Attendance", href: "/parent/attendance", icon: "CalendarCheck" },
  { title: "Deficit Notices", href: "/parent/notices", icon: "ShieldAlert" },
  { title: "Contact TG", href: "/parent/contact", icon: "MessageSquare" },
];

export const NAV_ITEMS_BY_ROLE: Record<Role, NavItem[]> = {
  STUDENT: STUDENT_NAV_ITEMS,
  FACULTY: FACULTY_NAV_ITEMS,
  TG: TG_NAV_ITEMS,
  HOD: HOD_NAV_ITEMS,
  SUPER_ADMIN: ADMIN_NAV_ITEMS,
  PARENT: PARENT_NAV_ITEMS,
};

