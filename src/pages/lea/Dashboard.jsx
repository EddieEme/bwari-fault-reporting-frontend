import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AlertTriangle, ClipboardList, CheckCircle2, Clock } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { listFaults, getAnalyticsSummary } from "../../api/faultsApi";
import StatusBadge from "../../components/StatusBadge";
import SeverityBadge from "../../components/SeverityBadge";
import TicketChip from "../../components/TicketChip";
import Pagination, { DEFAULT_PAGE_SIZE } from "../../components/Pagination";

function StatCard({ icon: Icon, label, value, tone = "text-ink" }) {
  return (
    <div className="rounded-md border border-ink/10 bg-white p-5">
      <Icon size={18} className={tone} strokeWidth={1.75} />
      <p className={`mt-3 font-display text-3xl font-medium ${tone}`}>{value}</p>
      <p className="mt-1 text-xs uppercase tracking-wide text-slate">{label}</p>
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const [summary, setSummary] = useState(null);
  const [criticalFaults, setCriticalFaults] = useState([]);
  const [page, setPage] = useState(1);

  useEffect(() => {
    getAnalyticsSummary().then(setSummary);
    listFaults({ user, filters: { severity: "Critical" } }).then((data) =>
      setCriticalFaults(data.filter((f) => !["RESOLVED", "REJECTED"].includes(f.status)))
    );
  }, [user]);

  const totalPages = Math.max(1, Math.ceil(criticalFaults.length / DEFAULT_PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pagedCritical = criticalFaults.slice(
    (currentPage - 1) * DEFAULT_PAGE_SIZE,
    currentPage * DEFAULT_PAGE_SIZE
  );

  return (
    <div>
      <p className="text-xs font-medium uppercase tracking-wide text-slate">Bwari LEA Secretariat</p>
      <h1 className="mt-1 font-display text-2xl font-medium text-ink">District dashboard</h1>
      <p className="mt-1.5 text-sm text-slate">
        Live visibility across every school under Bwari Area Council.
      </p>

      <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
        <StatCard icon={ClipboardList} label="Total tickets" value={summary?.totalTickets ?? "—"} />
        <StatCard icon={Clock} label="Open tickets" value={summary?.openTickets ?? "—"} tone="text-amber-dark" />
        <StatCard icon={AlertTriangle} label="Critical open" value={summary?.criticalOpen ?? "—"} tone="text-signal-dark" />
        <StatCard icon={CheckCircle2} label="Resolved" value={summary?.resolvedTickets ?? "—"} tone="text-verdant-dark" />
      </div>

      <div className="mt-8">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display text-lg font-medium text-ink">Needs attention now</h2>
          <Link to="/lea/triage" className="focus-ring text-sm text-ink-soft underline hover:text-ink">
            Open triage console
          </Link>
        </div>
        <div className="divide-y divide-ink/10 rounded-md border border-ink/10 bg-white">
          {criticalFaults.length === 0 && (
            <p className="px-5 py-6 text-sm text-slate">No open critical incidents right now.</p>
          )}
          {pagedCritical.map((f) => (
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
                <p className="mt-1 truncate text-sm font-medium text-ink">
                  {f.school?.name} &middot; {f.location}
                </p>
                <p className="mt-0.5 text-xs text-slate">{f.school?.district}</p>
              </div>
              <div className="flex flex-shrink-0 flex-col items-end gap-2">
                <StatusBadge status={f.status} />
                <SeverityBadge severity={f.severity} />
              </div>
            </Link>
          ))}
        </div>
        <Pagination
          page={currentPage}
          totalItems={criticalFaults.length}
          pageSize={DEFAULT_PAGE_SIZE}
          onPageChange={setPage}
        />
      </div>

      {summary && (
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          <div className="rounded-md border border-ink/10 bg-white p-5">
            <h3 className="mb-3 text-sm font-medium text-ink">Open incidents by district</h3>
            <ul className="flex flex-col gap-2">
              {Object.entries(summary.byDistrict)
                .sort((a, b) => b[1] - a[1])
                .map(([district, count]) => (
                  <li key={district} className="flex items-center gap-3 text-sm">
                    <span className="w-28 flex-shrink-0 text-ink-soft">{district}</span>
                    <span className="h-1.5 flex-1 rounded-full bg-ink/5">
                      <span
                        className="block h-1.5 rounded-full bg-clay"
                        style={{ width: `${(count / summary.totalTickets) * 100}%` }}
                      />
                    </span>
                    <span className="w-5 text-right text-xs text-slate">{count}</span>
                  </li>
                ))}
            </ul>
          </div>
          <div className="rounded-md border border-ink/10 bg-white p-5">
            <h3 className="mb-3 text-sm font-medium text-ink">Tickets by category</h3>
            <ul className="flex flex-col gap-2">
              {Object.entries(summary.byCategory)
                .sort((a, b) => b[1] - a[1])
                .map(([cat, count]) => (
                  <li key={cat} className="flex items-center gap-3 text-sm">
                    <span className="w-28 flex-shrink-0 text-ink-soft">{cat}</span>
                    <span className="h-1.5 flex-1 rounded-full bg-ink/5">
                      <span
                        className="block h-1.5 rounded-full bg-verdant"
                        style={{ width: `${(count / summary.totalTickets) * 100}%` }}
                      />
                    </span>
                    <span className="w-5 text-right text-xs text-slate">{count}</span>
                  </li>
                ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
