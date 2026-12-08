const SEVERITY_STYLES = {
  low: "text-verdant-dark",
  medium: "text-amber-dark",
  critical: "text-signal-dark",
};

export default function SeverityBadge({ severity = "", className = "" }) {
  const norm = String(severity || "").toLowerCase();
  const color =
    norm === "critical" ? "#C1432D" : norm === "medium" ? "#E8A33D" : "#3F6E52";

  return (
    <span
      className={`inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider ${
        SEVERITY_STYLES[norm] || "text-ink/60"
      } ${className}`}
    >
      <span
        className="h-2 w-2 rotate-45"
        style={{
          backgroundColor: color,
        }}
      />
      {severity}
    </span>
  );
}
