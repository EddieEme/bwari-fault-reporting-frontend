import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ClipboardList,
  Clock,
  CheckCircle2,
  AlertTriangle,
  PlusCircle,
  Camera,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { listFaults } from "../../api/faultsApi";
import { getResolutionPhotoUrl } from "../../api/client";
import { STATUSES } from "../../api/mockData";
import StatusBadge from "../../components/StatusBadge";
import SeverityBadge from "../../components/SeverityBadge";
import TicketChip from "../../components/TicketChip";
import Button from "../../components/Button";

const STATUS_BAR_COLOR = {
  REPORTED: "bg-amber",
  UNDER_REVIEW: "bg-slate-light",
  INSPECTED: "bg-amber-dark",
  WORK_IN_PROGRESS: "bg-signal",
  RESOLVED: "bg-verdant",
  REJECTED: "bg-ink/40",
};

function StatCard({ icon: Icon, label, value, tone = "text-ink" }) {
  return (
    <div className="rounded-md border border-ink/10 bg-white p-5">
      <Icon size={18} className={tone} strokeWidth={1.75} />
      <p className={`mt-3 font-display text-3xl font-medium ${tone}`}>{value}</p>
      <p className="mt-1 text-xs uppercase tracking-wide text-slate">{label}</p>
    </div>
  );
}

export default function SchoolDashboard() {
  const { user } = useAuth();
  const [faults, setFaults] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    listFaults({ user })
      .then((data) => {
        if (active) {
          setFaults(Array.isArray(data) ? data : []);
          setLoading(false);
        }
      })
      .catch(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user]);

  const total = faults.length;
  const openCount = faults.filter((f) => !["RESOLVED", "REJECTED"].includes(f.status)).length;
  const criticalOpenCount = faults.filter(
    (f) => f.severity === "Critical" && !["RESOLVED", "REJECTED"].includes(f.status)
  ).length;
  const resolvedCount = faults.filter((f) => f.status === "RESOLVED").length;

  const byStatus = STATUSES.reduce((acc, s) => {
    acc[s] = faults.filter((f) => f.status === s).length;
    return acc;
  }, {});

  const byCategory = faults.reduce((acc, f) => {
    const key = f.category || "Other";
    acc[key] = (acc[key] || 0) + 1;
    return acc;
  }, {});

  const recentFaults = [...faults]
    .sort((a, b) => new Date(b.updatedAt || b.createdAt) - new Date(a.updatedAt || a.createdAt))
    .slice(0, 5);

  const schoolName = user?.school?.name || faults[0]?.school?.name || "School portal";

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-slate">{schoolName}</p>
          <h1 className="mt-1 font-display text-2xl font-medium text-ink">School dashboard</h1>
          <p className="mt-1.5 text-sm text-slate">
            Summary of your school&apos;s reported faults and current repair status.
          </p>
        </div>
        <Button as={Link} to="/school/report">
          <PlusCircle size={16} /> Report a fault
        </Button>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
        <StatCard icon={ClipboardList} label="Total reported" value={loading ? "—" : total} />
        <StatCard icon={Clock} label="Open tickets" value={loading ? "—" : openCount} tone="text-amber-dark" />
        <StatCard icon={AlertTriangle} label="Critical open" value={loading ? "—" : criticalOpenCount} tone="text-signal-dark" />
        <StatCard icon={CheckCircle2} label="Resolved" value={loading ? "—" : resolvedCount} tone="text-verdant-dark" />
      </div>

      <div className="mt-8 grid gap-4 md:grid-cols-2">
        <div className="rounded-md border border-ink/10 bg-white p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-medium text-ink">Status summary</h2>
            <Link to="/school/tickets" className="focus-ring text-xs text-ink-soft underline hover:text-ink">
              View all
            </Link>
          </div>
          <ul className="flex flex-col gap-3">
            {STATUSES.map((status) => {
              const count = byStatus[status] || 0;
              const pct = total > 0 ? (count / total) * 100 : 0;
              return (
                <li key={status}>
                  <Link
                    to={`/school/tickets?status=${status}`}
                    className="focus-ring flex items-center gap-3 rounded py-0.5 text-sm hover:bg-paper-dim/60"
                  >
                    <span className="w-36 flex-shrink-0">
                      <StatusBadge status={status} />
                    </span>
                    <span className="h-1.5 flex-1 rounded-full bg-ink/5">
                      <span
                        className={`block h-1.5 rounded-full ${STATUS_BAR_COLOR[status] || "bg-ink"}`}
                        style={{ width: `${pct}%` }}
                      />
                    </span>
                    <span className="w-6 text-right font-mono text-xs text-slate">{count}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="rounded-md border border-ink/10 bg-white p-5">
          <h2 className="mb-3 text-sm font-medium text-ink">Faults by category</h2>
          {Object.keys(byCategory).length === 0 ? (
            <p className="py-6 text-sm text-slate">
              {loading ? "Loading summary…" : "No faults reported yet for this school."}
            </p>
          ) : (
            <ul className="flex flex-col gap-3">
              {Object.entries(byCategory)
                .sort((a, b) => b[1] - a[1])
                .map(([cat, count]) => (
                  <li key={cat} className="flex items-center gap-3 text-sm">
                    <span className="w-28 flex-shrink-0 text-ink-soft">{cat}</span>
                    <span className="h-1.5 flex-1 rounded-full bg-ink/5">
                      <span
                        className="block h-1.5 rounded-full bg-clay"
                        style={{ width: `${total > 0 ? (count / total) * 100 : 0}%` }}
                      />
                    </span>
                    <span className="w-6 text-right font-mono text-xs text-slate">{count}</span>
                  </li>
                ))}
            </ul>
          )}
        </div>
      </div>

      <div className="mt-8">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display text-lg font-medium text-ink">Recent fault activity</h2>
          <Link to="/school/tickets" className="focus-ring text-sm text-ink-soft underline hover:text-ink">
            My tickets
          </Link>
        </div>
        <div className="divide-y divide-ink/10 rounded-md border border-ink/10 bg-white">
          {loading && <p className="px-5 py-6 text-sm text-slate">Loading recent tickets…</p>}
          {!loading && recentFaults.length === 0 && (
            <p className="px-5 py-6 text-sm text-slate">No fault reports submitted yet.</p>
          )}
          {recentFaults.map((f) => (
            <Link
              key={f.id}
              to={`/tickets/${f.id}`}
              className="focus-ring flex items-center justify-between gap-4 px-5 py-4 hover:bg-paper-dim"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2.5">
                  <TicketChip ticketId={f.ticketId} />
                  <span className="text-xs text-slate">{f.category}</span>
                </div>
                <p className="mt-1 truncate text-sm font-medium text-ink">{f.location}</p>
                <p className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-slate">
                  <span>
                    Updated{" "}
                    {new Date(f.updatedAt || f.createdAt).toLocaleDateString("en-GB", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </span>
                  {getResolutionPhotoUrl(f) && (
                    <span className="inline-flex items-center gap-1 text-verdant-dark">
                      <Camera size={12} /> Repair photo attached
                    </span>
                  )}
                </p>
              </div>
              <div className="flex flex-shrink-0 flex-col items-end gap-2">
                <StatusBadge status={f.status} />
                <SeverityBadge severity={f.severity} />
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
