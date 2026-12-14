import { useEffect, useState } from "react";
import { Plus, UserRound } from "lucide-react";
import { listUsers, createUser, listSchools } from "../../api/faultsApi";
import { ROLES } from "../../api/mockData";
import Button from "../../components/Button";

const ROLE_LABELS = {
  [ROLES.SCHOOL_ADMIN]: "School Administrator",
  [ROLES.LEA_OFFICER]: "LEA Works Officer",
  [ROLES.SYSTEM_ADMIN]: "System Administrator",
};

const ROLE_STYLES = {
  [ROLES.SCHOOL_ADMIN]: "bg-verdant-bg text-verdant-dark",
  [ROLES.LEA_OFFICER]: "bg-amber-bg text-amber-dark",
  [ROLES.SYSTEM_ADMIN]: "bg-ink/10 text-ink-soft",
};

const emptyForm = { name: "", email: "", title: "", role: ROLES.SCHOOL_ADMIN, schoolId: "" };

export default function ManageUsers() {
  const [users, setUsers] = useState([]);
  const [schools, setSchools] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const load = () => {
    setLoading(true);
    listUsers().then((data) => {
      setUsers(data);
      setLoading(false);
    });
  };

  useEffect(() => {
    load();
    listSchools().then(setSchools);
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    await createUser({
      ...form,
      schoolId: form.role === ROLES.SCHOOL_ADMIN ? Number(form.schoolId) || null : null,
    });
    setSaving(false);
    setForm(emptyForm);
    setShowForm(false);
    load();
  };

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-medium text-ink">Users &amp; roles</h1>
          <p className="mt-1.5 text-sm text-slate">
            Role-based access separates School Administrators, LEA Works Officers and System Administrators.
          </p>
        </div>
        <Button onClick={() => setShowForm((v) => !v)}>
          <Plus size={16} /> Add user
        </Button>
      </div>

      {showForm && (
        <form onSubmit={submit} className="mt-5 grid grid-cols-1 gap-3 rounded-md border border-ink/10 bg-white p-5 sm:grid-cols-2">
          <label className="flex flex-col gap-1 text-xs font-medium text-ink-soft">
            Full name
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="focus-ring rounded border border-ink/20 px-3 py-2 text-sm"
            />
          </label>
          <label className="flex flex-col gap-1 text-xs font-medium text-ink-soft">
            Email
            <input
              required
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="focus-ring rounded border border-ink/20 px-3 py-2 text-sm"
            />
          </label>
          <label className="flex flex-col gap-1 text-xs font-medium text-ink-soft">
            Title
            <input
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. Headteacher"
              className="focus-ring rounded border border-ink/20 px-3 py-2 text-sm"
            />
          </label>
          <label className="flex flex-col gap-1 text-xs font-medium text-ink-soft">
            Role
            <select
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
              className="focus-ring rounded border border-ink/20 px-3 py-2 text-sm"
            >
              {Object.entries(ROLE_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          {form.role === ROLES.SCHOOL_ADMIN && (
            <label className="flex flex-col gap-1 text-xs font-medium text-ink-soft sm:col-span-2">
              Linked school
              <select
                required
                value={form.schoolId}
                onChange={(e) => setForm({ ...form, schoolId: e.target.value })}
                className="focus-ring rounded border border-ink/20 px-3 py-2 text-sm"
              >
                <option value="">Select a school…</option>
                {schools.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </label>
          )}
          <div className="flex justify-end gap-2 pt-2 sm:col-span-2">
            <Button type="button" variant="secondary" onClick={() => setShowForm(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? "Saving…" : "Save user"}
            </Button>
          </div>
        </form>
      )}

      <div className="mt-6 overflow-x-auto rounded-md border border-ink/10 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-ink/10 bg-paper-dim text-xs uppercase tracking-wide text-slate">
            <tr>
              <th className="px-5 py-3 font-medium">Name</th>
              <th className="px-5 py-3 font-medium">Role</th>
              <th className="px-5 py-3 font-medium">School</th>
              <th className="px-5 py-3 font-medium">Email</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-ink/10">
            {loading && (
              <tr>
                <td className="px-5 py-6 text-slate" colSpan={4}>Loading users…</td>
              </tr>
            )}
            {users.map((u) => (
              <tr key={u.id}>
                <td className="px-5 py-3.5">
                  <div className="flex items-center gap-2.5">
                    <UserRound size={15} className="text-slate flex-shrink-0" strokeWidth={1.75} />
                    <div>
                      <p className="font-medium text-ink">{u.name}</p>
                      <p className="text-xs text-slate">{u.title}</p>
                    </div>
                  </div>
                </td>
                <td className="px-5 py-3.5">
                  <span className={`rounded-sm px-2 py-0.5 text-xs font-medium ${ROLE_STYLES[u.role]}`}>
                    {ROLE_LABELS[u.role]}
                  </span>
                </td>
                <td className="px-5 py-3.5 text-ink-soft">{u.school?.name || "—"}</td>
                <td className="px-5 py-3.5 text-ink-soft">{u.email}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
