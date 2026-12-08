const STATUS_LABELS = {
  REPORTED: "Reported",
  UNDER_REVIEW: "Under review",
  INSPECTED: "Inspected",
  WORK_IN_PROGRESS: "Work in progress",
  RESOLVED: "Resolved",
  REJECTED: "Rejected",
};

const STATUS_STYLES = {
  REPORTED: "bg-amber-bg text-amber-dark border-amber-dark/30",
  UNDER_REVIEW: "bg-paper-dim text-slate border-slate/30",
  INSPECTED: "bg-amber-bg text-amber-dark border-amber-dark/30",
  WORK_IN_PROGRESS: "bg-signal-bg text-signal-dark border-signal-dark/30",
  RESOLVED: "bg-verdant-bg text-verdant-dark border-verdant-dark/30",
  REJECTED: "bg-ink/5 text-ink/50 border-ink/10",
};

export default function StatusBadge({ status, className = "" }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-sm border px-2 py-0.5 text-xs font-medium tracking-tight ${STATUS_STYLES[status] || "bg-ink/5 text-ink/60 border-ink/10"} ${className}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {STATUS_LABELS[status] || status}
    </span>
  );
}
