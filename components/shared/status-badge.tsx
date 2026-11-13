import { cn } from "@/lib/utils";

interface StatusBadgeProps {
  status: string;
  colorMap?: Record<string, string>;
  className?: string;
}

const DEFAULT_COLORS: Record<string, string> = {
  PRESENT: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
  LATE: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400",
  ABSENT: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
  APPROVED_LEAVE: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
  APPROVED: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
  EXEMPTED: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400",
  PENDING_SYNC: "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400",
  PENDING_REVIEW: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400",
  PENDING_TG: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400",
  PENDING_HOD: "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400",
  PENDING: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400",
  REJECTED: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
  CANCELLED: "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400",
  COMPLETED: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
  SCHEDULED: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
  IN_PROGRESS: "bg-cyan-100 text-cyan-800 dark:bg-cyan-900/30 dark:text-cyan-400",
  MISSED: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
  AUTO_CLOSED: "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400",
  MANUAL_OVERRIDE: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400",
  HALF_DAY_PENDING: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400",
  HALF_DAY_APPROVED: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
  HALF_DAY_REJECTED: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
};

export function StatusBadge({ status, colorMap, className }: StatusBadgeProps) {
  const colors = colorMap || DEFAULT_COLORS;
  const colorClass = colors[status] || "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200";
  const displayStatus = status.replace(/_/g, " ");

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
        colorClass,
        className
      )}
    >
      {displayStatus}
    </span>
  );
}

