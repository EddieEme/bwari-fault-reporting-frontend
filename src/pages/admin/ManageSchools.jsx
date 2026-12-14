import { useEffect, useState } from "react";
import { Plus, School } from "lucide-react";
import { listSchools, createSchool } from "../../api/faultsApi";
import { DISTRICTS } from "../../api/mockData";
import Button from "../../components/Button";

const emptyForm = { name: "", code: "", district: DISTRICTS[0], type: "Primary", enrollment: "" };

export default function ManageSchools() {
  const [schools, setSchools] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const load = () => {
    setLoading(true);
    listSchools().then((data) => {
      setSchools(data);
      setLoading(false);
    });
  };

  useEffect(load, []);

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    await createSchool({ ...form, enrollment: Number(form.enrollment) || 0 });
    setSaving(false);
    setForm(emptyForm);
    setShowForm(false);
    load();
  };

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-medium text-ink">School profiles</h1>
          <p className="mt-1.5 text-sm text-slate">
            Every school registered under Bwari LEA, with live open-ticket counts.
          </p>
        </div>
        <Button onClick={() => setShowForm((v) => !v)}>
          <Plus size={16} /> Add school
        </Button>
      </div>

      {showForm && (
        <form onSubmit={submit} className="mt-5 grid grid-cols-1 gap-3 rounded-md border border-ink/10 bg-white p-5 sm:grid-cols-2">
          <label className="flex flex-col gap-1 text-xs font-medium text-ink-soft">
            School name
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="focus-ring rounded border border-ink/20 px-3 py-2 text-sm"
            />
          </label>
          <label className="flex flex-col gap-1 text-xs font-medium text-ink-soft">
            School code
            <input
              required
              value={form.code}
              onChange={(e) => setForm({ ...form, code: e.target.value })}
              placeholder="BWR-SCH-0XX"
              className="focus-ring rounded border border-ink/20 px-3 py-2 text-sm"
            />
          </label>
          <label className="flex flex-col gap-1 text-xs font-medium text-ink-soft">
            District
            <select
              value={form.district}
              onChange={(e) => setForm({ ...form, district: e.target.value })}
              className="focus-ring rounded border border-ink/20 px-3 py-2 text-sm"
            >
              {DISTRICTS.map((d) => (
                <option key={d}>{d}</option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1 text-xs font-medium text-ink-soft">
            Type
            <select
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value })}
              className="focus-ring rounded border border-ink/20 px-3 py-2 text-sm"
            >
              <option>Primary</option>
              <option>Junior Secondary</option>
            </select>
          </label>
          <label className="flex flex-col gap-1 text-xs font-medium text-ink-soft">
            Enrollment
            <input
              type="number"
              min="0"
              value={form.enrollment}
              onChange={(e) => setForm({ ...form, enrollment: e.target.value })}
              className="focus-ring rounded border border-ink/20 px-3 py-2 text-sm"
            />
          </label>
          <div className="flex justify-end gap-2 pt-2 sm:col-span-2">
            <Button type="button" variant="secondary" onClick={() => setShowForm(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? "Saving…" : "Save school"}
            </Button>
          </div>
        </form>
      )}

      <div className="mt-6 overflow-x-auto rounded-md border border-ink/10 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-ink/10 bg-paper-dim text-xs uppercase tracking-wide text-slate">
            <tr>
              <th className="px-5 py-3 font-medium">School</th>
              <th className="px-5 py-3 font-medium">District</th>
              <th className="px-5 py-3 font-medium">Type</th>
              <th className="px-5 py-3 font-medium">Enrollment</th>
              <th className="px-5 py-3 font-medium">Open tickets</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-ink/10">
            {loading && (
              <tr>
                <td className="px-5 py-6 text-slate" colSpan={5}>Loading schools…</td>
              </tr>
            )}
            {schools.map((s) => (
              <tr key={s.id}>
                <td className="px-5 py-3.5">
                  <div className="flex items-center gap-2.5">
                    <School size={15} className="text-clay flex-shrink-0" strokeWidth={1.75} />
                    <div>
                      <p className="font-medium text-ink">{s.name}</p>
                      <p className="font-mono text-xs text-slate">{s.code}</p>
                    </div>
                  </div>
                </td>
                <td className="px-5 py-3.5 text-ink-soft">{s.district}</td>
                <td className="px-5 py-3.5 text-ink-soft">{s.type}</td>
                <td className="px-5 py-3.5 text-ink-soft">{s.enrollment.toLocaleString()}</td>
                <td className="px-5 py-3.5">
                  <span
                    className={`font-medium ${s.openFaultCount > 0 ? "text-signal-dark" : "text-verdant-dark"}`}
                  >
                    {s.openFaultCount}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
