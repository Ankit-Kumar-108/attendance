// ============================================
// Shared Types & Interfaces
// ============================================

export type Role = "STUDENT" | "FACULTY" | "TG" | "HOD" | "SUPER_ADMIN" | "PARENT";

export interface SessionUser {
  id: string;
  email: string;
  name: string;
  role: Role;
  profileId?: string;
}

export interface NavItem {
  title: string;
  href: string;
  icon: string;
  badge?: number;
  children?: NavItem[];
}

export interface PageProps {
  params: Promise<Record<string, string>>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export interface StatCard {
  title: string;
  value: string | number;
  change?: string;
  changeType?: "increase" | "decrease" | "neutral";
  icon?: string;
}

export interface AttendanceSummary {
  totalDays: number;
  presentDays: number;
  absentDays: number;
  lateDays: number;
  leaveDays: number;
  percentage: number;
}

export interface MonthlyAttendance {
  month: string;
  year: number;
  days: {
    date: string;
    status: string;
    remarks?: string;
  }[];
}

export interface TeachingRegisterEntry {
  id: string;
  date: string;
  subject: string;
  scheduledFaculty: string;
  actualFaculty: string;
  academicYear: string;
  scheduledStart: string;
  scheduledEnd: string;
  actualStart?: string;
  actualEnd?: string;
  duration?: number;
  status: string;
  isLateStart: boolean;
  isSubstituted: boolean;
  remarks?: string;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface FilterOptions {
  academicYearId?: string;
  batchId?: string;
  sectionId?: string;
  status?: string;
  startDate?: string;
  endDate?: string;
  search?: string;
}

