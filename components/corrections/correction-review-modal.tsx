"use client";

import { useEffect, useState } from "react";
import { UserAvatar } from "@/components/shared/user-avatar";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import type {
  LeaveApplicantUser,
  LeaveApprovalEntry,
  LeaveAttendanceSummary,
} from "@/components/leave/leave-review-modal";
import {
  X,
  Check,
  Phone,
  Mail,
  Calendar,
  ArrowRight,
  FileText,
  Paperclip,
  AlertTriangle,
  History,
  Building2,
} from "lucide-react";

export interface CorrectionReviewItem {
  id: string;
  targetDate: string;
  currentStatus: string;
  requestedStatus: string;
  reason: string;
  evidence?: string[] | unknown;
  status: string;
  createdAt: string;
  approvals?: LeaveApprovalEntry[];
  attendanceSummary?: LeaveAttendanceSummary | null;
  user?: LeaveApplicantUser | null;
}

interface CorrectionReviewModalProps {
  correction: CorrectionReviewItem | null;
  onClose: () => void;
  canReview?: boolean;
  isSubmitting?: boolean;
  submittingAction?: "APPROVE" | "REJECT" | null;
  onDecision?: (
    id: string,
    action: "APPROVE" | "REJECT",
    remarks: string
  ) => Promise<void> | void;
}

export function CorrectionReviewModal({
  correction,
  onClose,
  canReview = false,
  isSubmitting = false,
  submittingAction = null,
  onDecision,
}: CorrectionReviewModalProps) {
  const [remarks, setRemarks] = useState("");

  useEffect(() => {
    setRemarks("");
  }, [correction?.id]);

  if (!correction) return null;

  const user = correction.user;
  const student = user?.studentProfile;
  const faculty = user?.facultyProfile;
  const evidenceList = Array.isArray(correction.evidence)
    ? correction.evidence.filter((e): e is string => typeof e === "string" && e.length > 0)
    : [];
  const attendance = correction.attendanceSummary;
  const isLowAttendance = attendance && attendance.percentage < 75;
  const isWarningAttendance =
    attendance && attendance.percentage >= 75 && attendance.percentage < 78;

  const academicChips: string[] = [];
  if (student) {
    if (student.academicYear?.department?.name) {
      academicChips.push(student.academicYear.department.name);
    }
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
            <h3 className="text-base sm:text-lg font-bold">
              Correction Request Details
            </h3>
            <p className="text-xs text-muted-foreground">
              Submitted {new Date(correction.createdAt).toLocaleString()}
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
                  <p className="font-semibold text-sm sm:text-base truncate">
                    {user.name}
                  </p>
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
                    className="inline-flex items-center gap-1 rounded-md border bg-background px-2 py-0.5 text-[11px] font-medium text-foreground/90"
                  >
                    {faculty ? (
                      <Building2 className="h-3 w-3 text-muted-foreground" />
                    ) : null}
                    {chip}
                  </span>
                ))}
              </div>
            )}

            {attendance && (
              <div
                className={`rounded-lg border px-3 py-2 text-xs flex flex-wrap items-center justify-between gap-2 ${
                  isLowAttendance
                    ? "border-destructive/40 bg-destructive/10 text-destructive"
                    : isWarningAttendance
                    ? "border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300"
                    : "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                }`}
              >
                <div className="flex items-center gap-1.5 font-medium">
                  {isLowAttendance && <AlertTriangle className="h-3.5 w-3.5 shrink-0" />}
                  <span>
                    Attendance: {attendance.percentage.toFixed(1)}% (
                    {attendance.presentDays}/{attendance.totalWorkingDays} days)
                  </span>
                </div>
                {isLowAttendance && (
                  <span className="text-[11px] font-semibold">Below 75%</span>
                )}
              </div>
            )}
          </div>
        )}

        {/* Correction Summary */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="rounded-lg border p-3 space-y-1">
            <div className="flex items-center gap-1.5 text-muted-foreground">
              <Calendar className="h-3.5 w-3.5" />
              <span>Disputed Date &amp; Review</span>
            </div>
            <p className="font-semibold text-sm">
              {new Date(correction.targetDate).toDateString()}
            </p>
            <div className="pt-0.5">
              <StatusBadge status={correction.status} />
            </div>
          </div>

          <div className="rounded-lg border p-3 space-y-1.5">
            <div className="text-muted-foreground">Status Change Requested</div>
            <div className="flex flex-wrap items-center gap-2 pt-0.5">
              <StatusBadge status={correction.currentStatus} />
              <ArrowRight className="h-3.5 w-3.5 text-muted-foreground" />
              <StatusBadge status={correction.requestedStatus} />
            </div>
          </div>
        </div>

        {/* Reason */}
        <div className="rounded-lg border p-3.5 space-y-1.5">
          <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
            <FileText className="h-3.5 w-3.5" />
            <span>Detailed Explanation</span>
          </div>
          <p className="text-sm leading-relaxed whitespace-pre-wrap break-words">
            {correction.reason}
          </p>
        </div>

        {/* Evidence */}
        {evidenceList.length > 0 && (
          <div className="rounded-lg border p-3.5 space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
              <Paperclip className="h-3.5 w-3.5" />
              <span>Supporting Evidence</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {evidenceList.map((doc, idx) => (
                <a
                  key={`${doc}-${idx}`}
                  href={doc}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-md border bg-muted/40 px-2.5 py-1.5 text-xs font-medium text-primary hover:bg-muted transition"
                >
                  <Paperclip className="h-3 w-3" />
                  Evidence {idx + 1}
                </a>
              ))}
            </div>
          </div>
        )}

        {/* Approval History */}
        {correction.approvals && correction.approvals.length > 0 && (
          <div className="rounded-lg border p-3.5 space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
              <History className="h-3.5 w-3.5" />
              <span>Review History</span>
            </div>
            <div className="space-y-2">
              {correction.approvals.map((app, i) => (
                <div
                  key={app.id || `${app.stage}-${i}`}
                  className="flex flex-wrap items-start justify-between gap-2 rounded-md bg-muted/30 px-3 py-2 text-xs"
                >
                  <div>
                    <span className="font-semibold">
                      {app.stage} {app.action === "APPROVE" ? "Approved" : "Rejected"}
                    </span>
                    {app.approver?.name && (
                      <span className="text-muted-foreground"> by {app.approver.name}</span>
                    )}
                    {app.remarks && (
                      <p className="text-muted-foreground mt-0.5">{app.remarks}</p>
                    )}
                  </div>
                  {app.createdAt && (
                    <span className="text-[11px] text-muted-foreground">
                      {new Date(app.createdAt).toLocaleDateString()}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Reviewer Action Box */}
        {canReview && onDecision && (
          <div className="space-y-3 border-t pt-4">
            <div>
              <label
                htmlFor="correction-review-remarks"
                className="block text-xs font-medium mb-1"
              >
                Remarks / Audit Note (optional)
              </label>
              <textarea
                id="correction-review-remarks"
                rows={2}
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                placeholder="Add verification note or rejection reason..."
                className="w-full rounded-lg border bg-background px-3 py-2 text-sm"
                disabled={isSubmitting}
              />
            </div>

            <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                disabled={isSubmitting}
                className="w-full sm:w-auto"
              >
                Close
              </Button>
              <Button
                type="button"
                variant="destructive"
                loading={isSubmitting && submittingAction === "REJECT"}
                disabled={isSubmitting}
                onClick={() => onDecision(correction.id, "REJECT", remarks.trim())}
                className="w-full sm:w-auto"
              >
                {!(isSubmitting && submittingAction === "REJECT") && (
                  <X className="mr-1.5 h-4 w-4" />
                )}
                Reject
              </Button>
              <Button
                type="button"
                className="w-full sm:w-auto bg-green-600 hover:bg-green-700"
                loading={isSubmitting && submittingAction === "APPROVE"}
                disabled={isSubmitting}
                onClick={() => onDecision(correction.id, "APPROVE", remarks.trim())}
              >
                {!(isSubmitting && submittingAction === "APPROVE") && (
                  <Check className="mr-1.5 h-4 w-4" />
                )}
                Approve Correction
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
