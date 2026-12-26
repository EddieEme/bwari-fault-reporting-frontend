import { useEffect, useState } from "react";
import { Plus, UserRound, Pencil, KeyRound, Trash2 } from "lucide-react";
import {
  listUsers,
  createUser,
  updateUser,
  changeUserPassword,
  deleteUser,
  listSchools,
} from "../../api/faultsApi";
import { formatApiError } from "../../api/client";
import { useAuth } from "../../context/AuthContext";
import { ROLES } from "../../api/mockData";
import Button from "../../components/Button";
import Pagination, { DEFAULT_PAGE_SIZE } from "../../components/Pagination";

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

const emptyForm = {
  name: "",
  email: "",
  title: "",
  role: ROLES.SCHOOL_ADMIN,
  schoolId: "",
  password: "",
};

const getUserDisplayName = (u) =>
  u.name || u.full_name || [u.first_name, u.last_name].filter(Boolean).join(" ") || u.email;

const getUserSchoolId = (u) =>
  u.schoolId ?? u.school_id ?? (typeof u.school === "object" ? u.school?.id : u.school) ?? "";

export default function ManageUsers() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [schools, setSchools] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const [passwordTarget, setPasswordTarget] = useState(null);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);

  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState("");
  const [page, setPage] = useState(1);

  const totalPages = Math.max(1, Math.ceil(users.length / DEFAULT_PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pagedUsers = users.slice(
    (currentPage - 1) * DEFAULT_PAGE_SIZE,
    currentPage * DEFAULT_PAGE_SIZE
  );

  const refreshUsers = async () => {
    setLoading(true);
    try {
      const data = await listUsers();
      setUsers(data);
    } catch (e) {
      setError(formatApiError(e, "Failed to load users."));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    Promise.all([listUsers(), listSchools()])
      .then(([usersData, schoolsData]) => {
        if (active) {
          setUsers(usersData);
          setSchools(schoolsData);
          setLoading(false);
        }
      })
      .catch((e) => {
        if (active) {
          setError(formatApiError(e, "Failed to load users."));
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
    setPasswordTarget(null);
    setConfirmDeleteId(null);
    setEditingId(null);
    setForm(emptyForm);
    setShowForm((v) => (editingId !== null ? true : !v));
  };

  const openEdit = (u) => {
    setError("");
    setFeedback("");
    setPasswordTarget(null);
    setConfirmDeleteId(null);
    setEditingId(u.id);
    setForm({
      name: getUserDisplayName(u),
      email: u.email || "",
      title: u.title || "",
      role: u.role || ROLES.SCHOOL_ADMIN,
      schoolId: String(getUserSchoolId(u) || ""),
      password: "",
    });
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setForm(emptyForm);
  };

  const openPasswordModal = (u) => {
    setError("");
    setFeedback("");
    closeForm();
    setConfirmDeleteId(null);
    setPasswordTarget(u);
    setNewPassword("");
    setConfirmPassword("");
  };

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    setFeedback("");

    const payload = {
      name: form.name.trim(),
      email: form.email.trim(),
      title: form.title.trim(),
      role: form.role,
      schoolId: form.role === ROLES.SCHOOL_ADMIN ? Number(form.schoolId) || null : null,
    };
    if (form.password.trim()) {
      payload.password = form.password;
    }

    try {
      if (editingId !== null) {
        await updateUser(editingId, payload);
        setFeedback(`Updated "${payload.name}".`);
      } else {
        await createUser(payload);
        setFeedback(`Added "${payload.name}".`);
      }
      closeForm();
      await refreshUsers();
    } catch (err) {
      setError(formatApiError(err, "Unable to save user."));
    } finally {
      setSaving(false);
    }
  };

  const submitPasswordChange = async (e) => {
    e.preventDefault();
    if (newPassword.length < 4) {
      setError("Password must be at least 4 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    setSavingPassword(true);
    setError("");
    setFeedback("");
    try {
      await changeUserPassword(passwordTarget.id, newPassword);
      setFeedback(`Password updated for "${getUserDisplayName(passwordTarget)}".`);
      setPasswordTarget(null);
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      setError(formatApiError(err, "Unable to change password."));
    } finally {
      setSavingPassword(false);
    }
  };

  const handleDelete = async (u) => {
    setDeletingId(u.id);
    setError("");
    setFeedback("");
    try {
      await deleteUser(u.id);
      setConfirmDeleteId(null);
      if (editingId === u.id) closeForm();
      if (passwordTarget?.id === u.id) setPasswordTarget(null);
      setFeedback(`Deleted "${getUserDisplayName(u)}".`);
      await refreshUsers();
    } catch (err) {
      setError(formatApiError(err, "Unable to delete user."));
    } finally {
      setDeletingId(null);
    }
  };

  const getSchoolName = (u) => {
    if (u.school?.name) return u.school.name;
    const sid = getUserSchoolId(u);
    if (!sid) return "—";
    return schools.find((s) => String(s.id) === String(sid))?.name || `School #${sid}`;
  };

  const isSelf = (u) =>
    (currentUser?.id && u.id === currentUser.id) ||
    (currentUser?.email && u.email?.toLowerCase() === currentUser.email.toLowerCase());

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-medium text-ink">Users &amp; roles</h1>
          <p className="mt-1.5 text-sm text-slate">
            Role-based access separates School Administrators, LEA Works Officers and System Administrators.
          </p>
        </div>
        <Button onClick={openCreate}>
          <Plus size={16} /> Add user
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
            {editingId !== null ? "Edit user" : "New user"}
          </p>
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
              className="focus-ring rounded border border-ink/20 bg-white px-3 py-2 text-sm"
            >
              {Object.entries(ROLE_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          {form.role === ROLES.SCHOOL_ADMIN && (
            <label className="flex flex-col gap-1 text-xs font-medium text-ink-soft">
              Linked school
              <select
                required
                value={form.schoolId}
                onChange={(e) => setForm({ ...form, schoolId: e.target.value })}
                className="focus-ring rounded border border-ink/20 bg-white px-3 py-2 text-sm"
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
          <label className="flex flex-col gap-1 text-xs font-medium text-ink-soft">
            {editingId !== null ? "New password (optional)" : "Password"}
            <input
              type="password"
              required={editingId === null}
              minLength={4}
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder={editingId !== null ? "Leave blank to keep current" : "Minimum 4 characters"}
              className="focus-ring rounded border border-ink/20 px-3 py-2 text-sm"
            />
          </label>
          <div className="flex justify-end gap-2 pt-2 sm:col-span-2">
            <Button type="button" variant="secondary" onClick={closeForm}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? "Saving…" : editingId !== null ? "Update user" : "Save user"}
            </Button>
          </div>
        </form>
      )}

      {passwordTarget && (
        <form onSubmit={submitPasswordChange} className="mt-5 grid grid-cols-1 gap-3 rounded-md border border-ink/10 bg-white p-5 sm:grid-cols-2">
          <p className="text-sm font-medium text-ink sm:col-span-2">
            Change password for {getUserDisplayName(passwordTarget)} ({passwordTarget.email})
          </p>
          <label className="flex flex-col gap-1 text-xs font-medium text-ink-soft">
            New password
            <input
              required
              type="password"
              minLength={4}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Enter new password"
              className="focus-ring rounded border border-ink/20 px-3 py-2 text-sm"
            />
          </label>
          <label className="flex flex-col gap-1 text-xs font-medium text-ink-soft">
            Confirm password
            <input
              required
              type="password"
              minLength={4}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter new password"
              className="focus-ring rounded border border-ink/20 px-3 py-2 text-sm"
            />
          </label>
          <div className="flex justify-end gap-2 pt-2 sm:col-span-2">
            <Button type="button" variant="secondary" onClick={() => setPasswordTarget(null)}>
              Cancel
            </Button>
            <Button type="submit" disabled={savingPassword}>
              {savingPassword ? "Updating…" : "Update password"}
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
              <th className="px-5 py-3 text-right font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-ink/10">
            {loading && (
              <tr>
                <td className="px-5 py-6 text-slate" colSpan={5}>Loading users…</td>
              </tr>
            )}
            {!loading && users.length === 0 && (
              <tr>
                <td className="px-5 py-6 text-slate" colSpan={5}>No users found.</td>
              </tr>
            )}
            {pagedUsers.map((u) => (
              <tr key={u.id}>
                <td className="px-5 py-3.5">
                  <div className="flex items-center gap-2.5">
                    <UserRound size={15} className="text-slate flex-shrink-0" strokeWidth={1.75} />
                    <div>
                      <p className="font-medium text-ink">{getUserDisplayName(u)}</p>
                      <p className="text-xs text-slate">{u.title}</p>
                    </div>
                  </div>
                </td>
                <td className="px-5 py-3.5">
                  <span className={`rounded-sm px-2 py-0.5 text-xs font-medium ${ROLE_STYLES[u.role] || "bg-ink/10 text-ink-soft"}`}>
                    {ROLE_LABELS[u.role] || u.role}
                  </span>
                </td>
                <td className="px-5 py-3.5 text-ink-soft">{getSchoolName(u)}</td>
                <td className="px-5 py-3.5 text-ink-soft">{u.email}</td>
                <td className="px-5 py-3.5 text-right">
                  {confirmDeleteId === u.id ? (
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        disabled={deletingId === u.id}
                        onClick={() => handleDelete(u)}
                        className="focus-ring rounded bg-signal px-2.5 py-1 text-xs font-medium text-paper hover:bg-signal-dark disabled:opacity-50"
                      >
                        {deletingId === u.id ? "Deleting…" : "Confirm"}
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
                        onClick={() => openEdit(u)}
                        title="Edit user"
                        aria-label={`Edit ${getUserDisplayName(u)}`}
                        className="focus-ring rounded p-1.5 text-slate hover:bg-ink/5 hover:text-ink"
                      >
                        <Pencil size={15} strokeWidth={1.75} />
                      </button>
                      <button
                        type="button"
                        onClick={() => openPasswordModal(u)}
                        title="Change password"
                        aria-label={`Change password for ${getUserDisplayName(u)}`}
                        className="focus-ring rounded p-1.5 text-slate hover:bg-ink/5 hover:text-ink"
                      >
                        <KeyRound size={15} strokeWidth={1.75} />
                      </button>
                      {!isSelf(u) && (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(u.id)}
                          title="Delete user"
                          aria-label={`Delete ${getUserDisplayName(u)}`}
                          className="focus-ring rounded p-1.5 text-slate hover:bg-signal-bg hover:text-signal-dark"
                        >
                          <Trash2 size={15} strokeWidth={1.75} />
                        </button>
                      )}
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
        totalItems={users.length}
        pageSize={DEFAULT_PAGE_SIZE}
        onPageChange={setPage}
      />
    </div>
  );
}
