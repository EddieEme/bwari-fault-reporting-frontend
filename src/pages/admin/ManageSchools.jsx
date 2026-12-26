import { useEffect, useState } from "react";
import { Plus, School, Pencil, Trash2 } from "lucide-react";
import { listSchools, createSchool, updateSchool, deleteSchool } from "../../api/faultsApi";
import { formatApiError } from "../../api/client";
import { DISTRICTS } from "../../api/mockData";
import Button from "../../components/Button";
import Pagination, { DEFAULT_PAGE_SIZE } from "../../components/Pagination";

const emptyForm = { name: "", code: "", district: DISTRICTS[0], type: "Primary", enrollment: "" };

export default function ManageSchools() {
  const [schools, setSchools] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState("");
  const [page, setPage] = useState(1);

  const totalPages = Math.max(1, Math.ceil(schools.length / DEFAULT_PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pagedSchools = schools.slice(
    (currentPage - 1) * DEFAULT_PAGE_SIZE,
    currentPage * DEFAULT_PAGE_SIZE
  );

  const refreshSchools = async () => {
    setLoading(true);
    try {
      const data = await listSchools();
      setSchools(data);
    } catch (e) {
      setError(formatApiError(e, "Failed to load schools."));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    listSchools()
      .then((data) => {
        if (active) {
          setSchools(data);
          setLoading(false);
        }
      })
      .catch((e) => {
        if (active) {
          setError(formatApiError(e, "Failed to load schools."));
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const openCreate = () => {
    setError("");
    setFeedback("");
    setEditingId(null);
    setForm(emptyForm);
    setShowForm((v) => (editingId !== null ? true : !v));
  };

  const openEdit = (school) => {
    setError("");
    setFeedback("");
    setConfirmDeleteId(null);
    setEditingId(school.id);
    setForm({
      name: school.name || "",
      code: school.code || "",
      district: school.district || DISTRICTS[0],
      type: school.type || "Primary",
      enrollment: school.enrollment ?? "",
    });
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setForm(emptyForm);
  };

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    setFeedback("");
    const payload = { ...form, enrollment: Number(form.enrollment) || 0 };
    try {
      if (editingId !== null) {
        await updateSchool(editingId, payload);
        setFeedback(`Updated "${payload.name}".`);
      } else {
        await createSchool(payload);
        setFeedback(`Added "${payload.name}".`);
      }
      closeForm();
      await refreshSchools();
    } catch (err) {
      setError(formatApiError(err, "Unable to save school."));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (school) => {
    setDeletingId(school.id);
    setError("");
    setFeedback("");
    try {
      await deleteSchool(school.id);
      setConfirmDeleteId(null);
      setFeedback(`Deleted "${school.name}".`);
      if (editingId === school.id) closeForm();
      await refreshSchools();
    } catch (err) {
      setError(formatApiError(err, "Unable to delete school."));
    } finally {
      setDeletingId(null);
    }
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
        <Button onClick={openCreate}>
          <Plus size={16} /> Add school
        </Button>
      </div>

      {error && (
        <p className="mt-4 rounded bg-signal-bg px-3 py-2 text-sm text-signal-dark">{error}</p>
      )}
      {feedback && (
        <p className="mt-4 rounded bg-verdant-bg px-3 py-2 text-sm text-verdant-dark">{feedback}</p>
      )}

      {showForm && (
        <form onSubmit={submit} className="mt-5 grid grid-cols-1 gap-3 rounded-md border border-ink/10 bg-white p-5 sm:grid-cols-2">
          <p className="text-sm font-medium text-ink sm:col-span-2">
            {editingId !== null ? "Edit school" : "New school"}
          </p>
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
              className="focus-ring rounded border border-ink/20 bg-white px-3 py-2 text-sm"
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
              className="focus-ring rounded border border-ink/20 bg-white px-3 py-2 text-sm"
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
            <Button type="button" variant="secondary" onClick={closeForm}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? "Saving…" : editingId !== null ? "Update school" : "Save school"}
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
              <th className="px-5 py-3 text-right font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-ink/10">
            {loading && (
              <tr>
                <td className="px-5 py-6 text-slate" colSpan={6}>Loading schools…</td>
              </tr>
            )}
            {!loading && schools.length === 0 && (
              <tr>
                <td className="px-5 py-6 text-slate" colSpan={6}>No schools found.</td>
              </tr>
            )}
            {pagedSchools.map((s) => (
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
                <td className="px-5 py-3.5 text-ink-soft">{Number(s.enrollment ?? 0).toLocaleString()}</td>
                <td className="px-5 py-3.5">
                  <span
                    className={`font-medium ${(s.openFaultCount ?? 0) > 0 ? "text-signal-dark" : "text-verdant-dark"}`}
                  >
                    {s.openFaultCount ?? 0}
                  </span>
                </td>
                <td className="px-5 py-3.5 text-right">
                  {confirmDeleteId === s.id ? (
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        disabled={deletingId === s.id}
                        onClick={() => handleDelete(s)}
                        className="focus-ring rounded bg-signal px-2.5 py-1 text-xs font-medium text-paper hover:bg-signal-dark disabled:opacity-50"
                      >
                        {deletingId === s.id ? "Deleting…" : "Confirm"}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="focus-ring rounded border border-ink/20 px-2.5 py-1 text-xs text-ink-soft hover:bg-ink/5"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEdit(s)}
                        title="Edit school"
                        aria-label={`Edit ${s.name}`}
                        className="focus-ring rounded p-1.5 text-slate hover:bg-ink/5 hover:text-ink"
                      >
                        <Pencil size={15} strokeWidth={1.75} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(s.id)}
                        title="Delete school"
                        aria-label={`Delete ${s.name}`}
                        className="focus-ring rounded p-1.5 text-slate hover:bg-signal-bg hover:text-signal-dark"
                      >
                        <Trash2 size={15} strokeWidth={1.75} />
                      </button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Pagination
        page={currentPage}
        totalItems={schools.length}
        pageSize={DEFAULT_PAGE_SIZE}
        onPageChange={setPage}
      />
    </div>
  );
}
