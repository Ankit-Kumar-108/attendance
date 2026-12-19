import { z } from "zod";

export const leaveRequestSchema = z.object({
  leaveType: z.enum(["SICK", "CASUAL", "EARNED", "DUTY", "MATERNITY", "PATERNITY", "OTHER"]),
  startDate: z.string().min(1, "Start date is required"),
  endDate: z.string().min(1, "End date is required"),
  reason: z.string().min(10, "Reason must be at least 10 characters"),
}).refine(
  (data) => {
    const start = new Date(data.startDate);
    if (Number.isNaN(start.getTime())) return false;

    const now = new Date();
    const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
    return start >= new Date(todayStr);
  },
  { message: "Start date cannot be in the past", path: ["startDate"] }
).refine(
  (data) => {
    const start = new Date(data.startDate);
    const end = new Date(data.endDate);
    return !Number.isNaN(start.getTime()) && !Number.isNaN(end.getTime()) && end >= start;
  },
  { message: "End date must be on or after start date", path: ["endDate"] }
);

export type LeaveRequestFormData = z.infer<typeof leaveRequestSchema>;

export const correctionRequestSchema = z.object({
  targetDate: z.string().min(1, "Target date is required"),
  currentStatus: z.enum(["ABSENT", "LATE", "PENDING_REVIEW", "REJECTED"]),
  requestedStatus: z.enum(["PRESENT", "LATE", "EXEMPTED"]),
  reason: z.string().min(10, "Reason must be at least 10 characters"),
}).refine(
  (data) => {
    const target = new Date(data.targetDate);
    if (Number.isNaN(target.getTime())) return false;

    const now = new Date();
    const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
    return target <= new Date(todayStr);
  },
  { message: "Target date cannot be in the future", path: ["targetDate"] }
).refine(
  (data) => data.currentStatus !== data.requestedStatus,
  { message: "Requested status must differ from current status", path: ["requestedStatus"] }
);

export type CorrectionRequestFormData = z.infer<typeof correctionRequestSchema>;

export const approvalSchema = z.object({
  action: z.enum(["APPROVE", "REJECT"]),
  remarks: z.string().optional(),
});

export type ApprovalFormData = z.infer<typeof approvalSchema>;

export const bulkAttendanceSchema = z.object({
  date: z.string().min(1, "Date is required"),
  academicYearId: z.string().min(1, "Academic year is required"),
  records: z.array(z.object({
    studentProfileId: z.string(),
    status: z.enum(["PRESENT", "LATE", "ABSENT"]),
    remarks: z.string().optional(),
  })),
});

export type BulkAttendanceFormData = z.infer<typeof bulkAttendanceSchema>;

export const subjectSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  code: z.string().min(2, "Code must be at least 2 characters"),
  subjectType: z.enum(["THEORY", "PRACTICAL", "TUTORIAL"]),
  academicYearId: z.string().min(1, "Academic year is required"),
});

export type SubjectFormData = z.infer<typeof subjectSchema>;

export const classScheduleSchema = z.object({
  academicYearId: z.string().min(1),
  subjectId: z.string().min(1),
  facultyId: z.string().min(1),
  dayOfWeek: z.number().min(0).max(6),
  startTime: z.string().min(1),
  endTime: z.string().min(1),
  room: z.string().optional(),
});

export type ClassScheduleFormData = z.infer<typeof classScheduleSchema>;

export const academicCalendarSchema = z.object({
  date: z.string().min(1),
  academicYearId: z.string().min(1),
  dayType: z.enum(["WORKING", "HOLIDAY", "EXAM", "SPECIAL"]),
  description: z.string().optional(),
  isEligibleForAttendance: z.boolean(),
});

export type AcademicCalendarFormData = z.infer<typeof academicCalendarSchema>;

export const substitutionSchema = z.object({
  originalFacultyId: z.string().min(1),
  substituteFacultyId: z.string().min(1),
  classScheduleId: z.string().min(1),
  date: z.string().min(1),
  type: z.enum(["PLANNED", "EMERGENCY"]),
  reason: z.string().optional(),
});

export type SubstitutionFormData = z.infer<typeof substitutionSchema>;

export const teachingSessionSchema = z.object({
  classScheduleId: z.string().min(1),
  date: z.string().min(1),
  actualStart: z.string().optional(),
  actualEnd: z.string().optional(),
  remarks: z.string().optional(),
});

export type TeachingSessionFormData = z.infer<typeof teachingSessionSchema>;

export const attendancePolicySchema = z.object({
  lateThresholdMinutes: z.number().min(1).max(60),
  attendanceWindowStart: z.string().min(1),
  attendanceWindowEnd: z.string().min(1),
  minimumPercentage: z.number().min(0).max(100),
  warningPercentage: z.number().min(0).max(100),
  facultyReportingTime: z.string().min(1),
  departmentCloseTime: z.string().min(1),
});

export type AttendancePolicyFormData = z.infer<typeof attendancePolicySchema>;

