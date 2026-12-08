"use client";

import { useEffect, useState } from "react";
import { UserAvatar } from "@/components/shared/user-avatar";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { getDaysInclusive } from "@/lib/utils";
import {
  X,
  Check,
  Phone,
  Mail,
  Calendar,
  GraduationCap,
  FileText,
  Paperclip,
  AlertTriangle,
  History,
  Building2,
} from "lucide-react";

export interface LeaveApprovalEntry {
  id?: string;
  stage: string;
  action: string;
  remarks?: string | null;
  createdAt?: string;
  approver?: { name?: string | null } | null;
}

export interface LeaveAttendanceSummary {
  percentage: number;
  presentDays: number;
  totalWorkingDays: number;
  approvedLeaveDays?: number;
}

export interface LeaveApplicantUser {
  name: string;
  email?: string | null;
  phone?: string | null;
  avatarUrl?: string | null;
  role?: string;
  studentProfile?: {
    enrollmentNo: string;
    rollNo: string | null;
    academicYear?: {
      name: string;
      year?: string;
      department?: { name: string; code?: string } | null;
    } | null;
    batch?: { name: string } | null;
    section?: { name: string } | null;
  } | null;
  facultyProfile?: {
    employeeId: string;
    designation?: string | null;
    department?: { name: string; code?: string } | null;
  } | null;
}

export interface LeaveReviewItem {
  id: string;
  leaveType: string;
  startDate: string;
  endDate: string;
  reason: string;
  status: string;
  createdAt: string;
  documents?: string[] | unknown;
  approvals?: LeaveApprovalEntry[];
  attendanceSummary?: LeaveAttendanceSummary | null;
  user?: LeaveApplicantUser | null;
}

interface LeaveReviewModalProps {
  leave: LeaveReviewItem | null;
  onClose: () => void;
  canReview?: boolean;
  isSubmitting?: boolean;
  submittingAction?: "APPROVE" | "REJECT" | null;
  onDecision?: (id: string, action: "APPROVE" | "REJECT", remarks: string) => Promise<void> | void;
}

export function LeaveReviewModal({
  leave,
  onClose,
  canReview = false,
  isSubmitting = false,
  submittingAction = null,
  onDecision,
}: LeaveReviewModalProps) {
  const [remarks, setRemarks] = useState("");

  useEffect(() => {
    setRemarks("");
  }, [leave?.id]);

  if (!leave) return null;

  const user = leave.user;
  const student = user?.studentProfile;
  const faculty = user?.facultyProfile;
  const docs = Array.isArray(leave.documents)
    ? leave.documents.filter((d): d is string => typeof d === "string" && d.length > 0)
    : [];
  const days = getDaysInclusive(leave.startDate, leave.endDate);
  const attendance = leave.attendanceSummary;
  const isLowAttendance = attendance && attendance.percentage < 75;
  const isWarningAttendance = attendance && attendance.percentage >= 75 && attendance.percentage < 78;

  const academicChips: string[] = [];
  if (student) {
    if (student.academicYear?.department?.name) academicChips.push(student.academicYear.department.name);
    if (student.academicYear?.name) {
      academicChips.push(
        student.academicYear.year
          ? `${student.academicYear.name} (${student.academicYear.year})`
          : student.academicYear.name
      );
    }
    if (student.batch?.name) academicChips.push(student.batch.name);
    if (student.section?.name) academicChips.push(student.section.name);
    if (student.rollNo) academicChips.push(`Roll: ${student.rollNo}`);
    if (student.enrollmentNo) academicChips.push(`ID: ${student.enrollmentNo}`);
  } else if (faculty) {
    if (faculty.department?.name) academicChips.push(faculty.department.name);
    if (faculty.designation) academicChips.push(faculty.designation);
    if (faculty.employeeId) academicChips.push(`Emp: ${faculty.employeeId}`);
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-xl max-h-[92vh] overflow-y-auto rounded-t-2xl sm:rounded-2xl border bg-card p-5 sm:p-6 shadow-xl space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="text-base sm:text-lg font-bold">Leave Request Details</h3>
            <p className="text-xs text-muted-foreground">
              Submitted {new Date(leave.createdAt).toLocaleString()}
            </p>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            onClick={onClose}
            aria-label="Close modal"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>

        {/* Applicant Banner */}
        {user && (
          <div className="rounded-xl border bg-muted/30 p-4 space-y-3">
            <div className="flex items-start gap-3">
              <UserAvatar name={user.name} avatarUrl={user.avatarUrl} size="lg" />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-semibold text-sm sm:text-base truncate">{user.name}</p>
                  {user.role && (
                    <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-semibold uppercase text-primary">
                      {user.role}
                    </span>
                  )}
                </div>

                <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                  {user.email && (
                    <a
                      href={`mailto:${user.email}`}
                      className="inline-flex items-center gap-1 hover:text-foreground"
                    >
                      <Mail className="h-3.5 w-3.5" />
                      <span className="truncate">{user.email}</span>
                    </a>
                  )}
                  {user.phone && (
                    <a
                      href={`tel:${user.phone}`}
                      className="inline-flex items-center gap-1 text-primary hover:underline font-medium"
                    >
                      <Phone className="h-3.5 w-3.5" />
                      <span>{user.phone}</span>
                    </a>
                  )}
                </div>
              </div>
            </div>

            {academicChips.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {academicChips.map((chip) => (
                  <span
                    key={chip}
                    className="inline-flex items-center gap-1 rounded-md border bg-background px-2 py-0.5 text-[11px] text-muted-foreground"
                  >
                    {student ? (
                      <GraduationCap className="h-3 w-3 text-primary" />
                    ) : (
                      <Building2 className="h-3 w-3 text-primary" />
                    )}
                    {chip}
                  </span>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Attendance Snapshot (when provided by API) */}
        {attendance && (
          <div
            className={`rounded-xl border p-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 ${
              isLowAttendance
                ? "border-destructive/40 bg-destructive/10"
                : isWarningAttendance
                  ? "border-amber-500/40 bg-amber-500/10"
                  : "border-green-500/30 bg-green-500/5"
            }`}
          >
            <div className="flex items-center gap-2.5">
              {isLowAttendance && (
                <AlertTriangle className="h-4 w-4 text-destructive shrink-0" />
              )}
              <div>
                <p className="text-xs font-semibold">
                  Current Attendance: {attendance.percentage.toFixed(1)}%
                </p>
                <p className="text-[11px] text-muted-foreground">
                  {attendance.presentDays} / {attendance.totalWorkingDays} working days present
                  {typeof attendance.approvedLeaveDays === "number"
                    ? ` • ${attendance.approvedLeaveDays} approved leave day(s)`
                    : ""}
                </p>
              </div>
            </div>
            <span
              className={`self-start sm:self-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                isLowAttendance
                  ? "bg-destructive/20 text-destructive"
                  : isWarningAttendance
                    ? "bg-amber-500/20 text-amber-700 dark:text-amber-300"
                    : "bg-green-500/20 text-green-700 dark:text-green-300"
              }`}
            >
              {isLowAttendance ? "Below 75% Deficit" : isWarningAttendance ? "Near Threshold" : "Eligible"}
            </span>
          </div>
        )}

        {/* Leave Info */}
        <div className="rounded-xl border p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-semibold">
              <FileText className="h-4 w-4 text-primary" />
              <span>{leave.leaveType} LEAVE</span>
            </div>
            <StatusBadge status={leave.status} />
          </div>

          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Calendar className="h-3.5 w-3.5 shrink-0" />
            <span>
              {new Date(leave.startDate).toDateString()} to{" "}
              {new Date(leave.endDate).toDateString()} ({days} Day{days > 1 ? "s" : ""})
            </span>
          </div>

          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1">
              Detailed Reason
            </p>
            <p className="rounded-lg bg-muted/40 p-3 text-xs sm:text-sm leading-relaxed whitespace-pre-wrap">
              {leave.reason}
            </p>
          </div>

          {docs.length > 0 && (
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">
                Supporting Documents
              </p>
              <div className="flex flex-wrap gap-2">
                {docs.map((docPath) => (
                  <a
                    key={docPath}
                    href={docPath}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg border bg-background px-2.5 py-1 text-xs text-primary hover:bg-muted transition"
                  >
                    <Paperclip className="h-3.5 w-3.5" />
                    <span className="truncate max-w-[200px]">
                      {docPath.split("/").pop() || docPath}
                    </span>
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Approval Timeline */}
        {leave.approvals && leave.approvals.length > 0 && (
          <div className="space-y-2">
            <p className="text-xs font-semibold flex items-center gap-1.5">
              <History className="h-3.5 w-3.5 text-primary" /> Approval History
            </p>
            <div className="space-y-2">
              {leave.approvals.map((a, idx) => (
                <div
                  key={a.id || idx}
                  className="rounded-lg border bg-muted/20 p-2.5 text-xs space-y-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold">
                      {a.stage} • {a.action}
                      {a.approver?.name ? ` by ${a.approver.name}` : ""}
                    </span>
                    {a.createdAt && (
                      <span className="text-[11px] text-muted-foreground">
                        {new Date(a.createdAt).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                  {a.remarks && (
                    <p className="text-muted-foreground">Remarks: {a.remarks}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Decision Box */}
        {canReview && onDecision && (
          <div className="border-t pt-4 space-y-3">
            <div>
              <label
                htmlFor="leave-review-remarks"
                className="block text-xs font-medium mb-1"
              >
                Decision Remarks (Optional)
              </label>
              <textarea
                id="leave-review-remarks"
                rows={2}
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                placeholder="Add verification note, attendance warning, or rejection reason..."
                className="w-full rounded-lg border bg-background px-3 py-2 text-sm"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <Button
                type="button"
                className="bg-green-600 hover:bg-green-700 w-full"
                loading={isSubmitting && submittingAction === "APPROVE"}
                disabled={isSubmitting}
                onClick={() => onDecision(leave.id, "APPROVE", remarks.trim())}
              >
                {!(isSubmitting && submittingAction === "APPROVE") && (
                  <Check className="mr-1.5 h-4 w-4" />
                )}
                Approve Leave
              </Button>
              <Button
                type="button"
                variant="destructive"
                className="w-full"
                loading={isSubmitting && submittingAction === "REJECT"}
                disabled={isSubmitting}
                onClick={() => onDecision(leave.id, "REJECT", remarks.trim())}
              >
                {!(isSubmitting && submittingAction === "REJECT") && (
                  <X className="mr-1.5 h-4 w-4" />
                )}
                Reject Leave
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
