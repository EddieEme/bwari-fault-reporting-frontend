import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Search, Inbox, Camera } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { listFaults } from "../../api/faultsApi";
import { getResolutionPhotoUrl } from "../../api/client";
import { CATEGORIES, SEVERITIES, STATUSES, DISTRICTS } from "../../api/mockData";
import StatusBadge from "../../components/StatusBadge";
import SeverityBadge from "../../components/SeverityBadge";
import TicketChip from "../../components/TicketChip";
import Pagination, { DEFAULT_PAGE_SIZE } from "../../components/Pagination";

const STATUS_LABELS = STATUSES.reduce((acc, s) => {
  acc[s] = s.replace(/_/g, " ");
  return acc;
}, {});

function Select({ value, onChange, options, placeholder }) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="focus-ring rounded border border-ink/15 bg-white px-2.5 py-2 text-xs text-ink-soft"
    >
      <option value="">{placeholder}</option>
      {options.map((o) => (
        <option key={o} value={o}>
          {STATUS_LABELS[o] || o}
        </option>
      ))}
    </select>
  );
}

export default function TriageConsole() {
  const { user } = useAuth();
  const [faults, setFaults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState({
    search: "",
    district: "",
    category: "",
    severity: "",
    status: "",
  });

  useEffect(() => {
    let active = true;
    listFaults({ user, filters })
      .then((data) => {
        if (active) {
          setFaults(data);
          setLoading(false);
        }
      })
      .catch(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user, filters]);

  const setFilter = (key) => (value) => {
    setLoading(true);
    setPage(1);
    setFilters((f) => ({ ...f, [key]: value }));
  };

  const totalPages = Math.max(1, Math.ceil(faults.length / DEFAULT_PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pagedFaults = faults.slice(
    (currentPage - 1) * DEFAULT_PAGE_SIZE,
    currentPage * DEFAULT_PAGE_SIZE
  );

  return (
    <div>
      <h1 className="font-display text-2xl font-medium text-ink">Triage console</h1>
      <p className="mt-1.5 text-sm text-slate">
        Filter incoming faults by district, category, severity and status.
      </p>

      <div className="mt-6 flex flex-wrap items-center gap-2">
        <div className="flex flex-1 min-w-[220px] items-center gap-2 rounded border border-ink/15 bg-white px-3 py-2">
          <Search size={15} className="text-slate" />
          <input
            value={filters.search}
            onChange={(e) => setFilter("search")(e.target.value)}
            placeholder="Search ticket ID, school or location"
            className="focus-ring w-full text-sm outline-none placeholder:text-ink/30"
          />
        </div>
        <Select value={filters.district} onChange={setFilter("district")} options={DISTRICTS} placeholder="All districts" />
        <Select value={filters.category} onChange={setFilter("category")} options={CATEGORIES} placeholder="All categories" />
        <Select value={filters.severity} onChange={setFilter("severity")} options={SEVERITIES} placeholder="All severities" />
        <Select value={filters.status} onChange={setFilter("status")} options={STATUSES} placeholder="All statuses" />
      </div>

      <div className="mt-5 divide-y divide-ink/10 rounded-md border border-ink/10 bg-white">
        {loading && <p className="px-5 py-6 text-sm text-slate">Loading tickets…</p>}
        {!loading && faults.length === 0 && (
          <div className="flex flex-col items-center gap-2 px-5 py-14 text-center">
            <Inbox size={26} className="text-ink/20" strokeWidth={1.5} />
            <p className="text-sm text-slate">No tickets match these filters.</p>
          </div>
        )}
        {pagedFaults.map((f) => (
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
              <p className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-slate">
                <span>{f.school?.district}</span>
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

      <Pagination
        page={currentPage}
        totalItems={faults.length}
        pageSize={DEFAULT_PAGE_SIZE}
        onPageChange={setPage}
      />
    </div>
  );
}
