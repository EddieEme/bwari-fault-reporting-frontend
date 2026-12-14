import { useEffect, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import { getAnalyticsSummary } from "../../api/faultsApi";

const STATUS_COLORS = {
  REPORTED: "#E8A33D",
  UNDER_REVIEW: "#8B948C",
  INSPECTED: "#B87C22",
  WORK_IN_PROGRESS: "#C1432D",
  RESOLVED: "#3F6E52",
  REJECTED: "#1C1F1D",
};

const STATUS_LABELS = {
  REPORTED: "Reported",
  UNDER_REVIEW: "Under review",
  INSPECTED: "Inspected",
  WORK_IN_PROGRESS: "Work in progress",
  RESOLVED: "Resolved",
  REJECTED: "Rejected",
};

export default function Analytics() {
  const [summary, setSummary] = useState(null);

  useEffect(() => {
    getAnalyticsSummary().then(setSummary);
  }, []);

  if (!summary) return <p className="text-sm text-slate">Loading analytics…</p>;

  const categoryData = Object.entries(summary.byCategory).map(([name, value]) => ({ name, value }));
  const districtData = Object.entries(summary.byDistrict)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);
  const statusData = Object.entries(summary.byStatus).map(([status, value]) => ({
    name: STATUS_LABELS[status],
    value,
    status,
  }));

  return (
    <div>
      <h1 className="font-display text-2xl font-medium text-ink">Infrastructure analytics</h1>
      <p className="mt-1.5 text-sm text-slate">
        Severity-weighted, evidence-based patterns across Bwari Area Council schools.
      </p>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-md border border-ink/10 bg-white p-5">
          <p className="font-display text-3xl font-medium text-ink">{summary.avgResolutionDays}</p>
          <p className="mt-1 text-xs uppercase tracking-wide text-slate">Avg. days to resolve</p>
        </div>
        <div className="rounded-md border border-ink/10 bg-white p-5">
          <p className="font-display text-3xl font-medium text-signal-dark">{summary.criticalOpen}</p>
          <p className="mt-1 text-xs uppercase tracking-wide text-slate">Critical &amp; unresolved</p>
        </div>
        <div className="rounded-md border border-ink/10 bg-white p-5">
          <p className="font-display text-3xl font-medium text-verdant-dark">
            {Math.round((summary.resolvedTickets / summary.totalTickets) * 100)}%
          </p>
          <p className="mt-1 text-xs uppercase tracking-wide text-slate">Overall resolution rate</p>
        </div>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <div className="rounded-md border border-ink/10 bg-white p-5">
          <h3 className="mb-4 text-sm font-medium text-ink">Defects by category</h3>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={categoryData} layout="vertical" margin={{ left: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1C1F1D14" horizontal={false} />
              <XAxis type="number" tick={{ fontSize: 11, fill: "#5B6660" }} allowDecimals={false} />
              <YAxis type="category" dataKey="name" width={80} tick={{ fontSize: 11, fill: "#5B6660" }} />
              <Tooltip contentStyle={{ fontSize: 12, borderRadius: 4 }} />
              <Bar dataKey="value" fill="#A85C32" radius={[0, 3, 3, 0]} barSize={16} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="rounded-md border border-ink/10 bg-white p-5">
          <h3 className="mb-4 text-sm font-medium text-ink">Defects by district</h3>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={districtData} layout="vertical" margin={{ left: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1C1F1D14" horizontal={false} />
              <XAxis type="number" tick={{ fontSize: 11, fill: "#5B6660" }} allowDecimals={false} />
              <YAxis type="category" dataKey="name" width={90} tick={{ fontSize: 11, fill: "#5B6660" }} />
              <Tooltip contentStyle={{ fontSize: 12, borderRadius: 4 }} />
              <Bar dataKey="value" fill="#3F6E52" radius={[0, 3, 3, 0]} barSize={16} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="rounded-md border border-ink/10 bg-white p-5 lg:col-span-2">
          <h3 className="mb-4 text-sm font-medium text-ink">Ticket lifecycle distribution</h3>
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie data={statusData} dataKey="value" nameKey="name" innerRadius={55} outerRadius={90} paddingAngle={2}>
                {statusData.map((entry) => (
                  <Cell key={entry.status} fill={STATUS_COLORS[entry.status]} />
                ))}
              </Pie>
              <Legend
                verticalAlign="middle"
                align="right"
                layout="vertical"
                iconSize={9}
                wrapperStyle={{ fontSize: 12, color: "#5B6660" }}
              />
              <Tooltip contentStyle={{ fontSize: 12, borderRadius: 4 }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
