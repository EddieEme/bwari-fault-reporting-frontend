import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Search, Inbox, Camera } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { listFaults } from "../../api/faultsApi";
import { getResolutionPhotoUrl } from "../../api/client";
import StatusBadge from "../../components/StatusBadge";
import SeverityBadge from "../../components/SeverityBadge";
import TicketChip from "../../components/TicketChip";

export default function TicketHistory() {
  const { user } = useAuth();
  const [faults, setFaults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    listFaults({ user, filters: { search } }).then((data) => {
      if (active) {
        setFaults(data);
        setLoading(false);
      }
    });
    return () => {
      active = false;
    };
  }, [user, search]);

  return (
    <div>
      <h1 className="font-display text-2xl font-medium text-ink">My tickets</h1>
      <p className="mt-1.5 text-sm text-slate">
        Every fault reported for {user?.school?.name}, from submission to resolution.
      </p>

      <div className="mt-6 flex items-center gap-2 rounded border border-ink/15 bg-white px-3 py-2">
        <Search size={16} className="text-slate" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by ticket ID, location or description"
          className="focus-ring w-full text-sm outline-none placeholder:text-ink/30"
        />
      </div>

      <div className="mt-5 divide-y divide-ink/10 rounded-md border border-ink/10 bg-white">
        {loading && (
          <p className="px-5 py-6 text-sm text-slate">Loading ticket history…</p>
        )}
        {!loading && faults.length === 0 && (
          <div className="flex flex-col items-center gap-2 px-5 py-14 text-center">
            <Inbox size={26} className="text-ink/20" strokeWidth={1.5} />
            <p className="text-sm text-slate">No tickets match your search yet.</p>
          </div>
        )}
        {faults.map((f) => (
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
                  Reported {new Date(f.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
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
  );
}
