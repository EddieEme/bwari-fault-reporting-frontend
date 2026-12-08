import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Wrench,
  Sofa,
  Droplets,
  Zap,
  Building2,
  ShieldAlert,
  Camera,
  CheckCircle2,
  X,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { submitFault, listSchools } from "../../api/faultsApi";
import { CATEGORIES, SEVERITIES } from "../../api/mockData";
import Button from "../../components/Button";
import SeverityBadge from "../../components/SeverityBadge";
import TicketChip from "../../components/TicketChip";

const CATEGORY_ICONS = {
  Roofing: Wrench,
  Furniture: Sofa,
  WASH: Droplets,
  Electrical: Zap,
  Structural: Building2,
  Security: ShieldAlert,
};

const STEPS = ["Category", "Severity", "Details", "Photo", "Review"];

export default function ReportFault() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [step, setStep] = useState(0);
  const [category, setCategory] = useState("");
  const [severity, setSeverity] = useState("");
  const [location, setLocation] = useState("");
  const [description, setDescription] = useState("");
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);
  const [schoolsList, setSchoolsList] = useState([]);
  const [selectedSchoolId, setSelectedSchoolId] = useState(
    user?.schoolId || user?.school_id || user?.school?.id || (typeof user?.school === "number" ? String(user.school) : "") || ""
  );

  useEffect(() => {
    listSchools()
      .then((data) => {
        const list = Array.isArray(data) ? data : (data?.results || []);
        setSchoolsList(list);
        const userSchoolId = user?.schoolId || user?.school_id || user?.school?.id || (typeof user?.school === "number" ? user.school : null);
        if (userSchoolId) {
          setSelectedSchoolId(String(userSchoolId));
        } else if (!selectedSchoolId && list.length > 0) {
          setSelectedSchoolId(String(list[0].id));
        }
      })
      .catch((err) => console.warn("Failed to load schools:", err));
  }, [user]);

  const effectiveSchoolId = selectedSchoolId || user?.schoolId || user?.school_id || user?.school?.id;

  const canAdvance = [
    Boolean(category),
    Boolean(severity),
    Boolean(effectiveSchoolId) && location.trim().length > 2 && description.trim().length > 9,
    Boolean(photoFile),
    true,
  ];

  const handlePhoto = (file) => {
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setError("Photo must be smaller than 5MB.");
      return;
    }
    setError("");
    setPhotoFile(file);
    setPhotoPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    setError("");
    try {
      const created = await submitFault({
        user: { ...user, schoolId: effectiveSchoolId },
        category,
        severity,
        location,
        description,
        photoFile,
      });
      setResult(created);
    } catch (e) {
      console.error("Submit fault error:", e);
      let msg = "Something went wrong. Please try again.";
      if (e.response?.data) {
        if (typeof e.response.data === "string") {
          msg = e.response.data;
        } else if (e.response.data.detail) {
          msg = e.response.data.detail;
        } else if (typeof e.response.data === "object") {
          msg = Object.entries(e.response.data)
            .map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(", ") : v}`)
            .join(" | ");
        }
      } else if (e.message) {
        msg = e.message;
      }
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setStep(0);
    setCategory("");
    setSeverity("");
    setLocation("");
    setDescription("");
    setPhotoFile(null);
    setPhotoPreview(null);
    setResult(null);
  };

  if (result) {
    return (
      <div className="mx-auto max-w-lg py-10 text-center">
        <CheckCircle2 size={44} className="mx-auto mb-5 text-verdant-dark" strokeWidth={1.5} />
        <h1 className="font-display text-2xl font-medium text-ink">Fault report submitted</h1>
        <p className="mt-2 text-sm text-slate">
          Bwari LEA has been notified. Track progress from your ticket history.
        </p>
        <div className="mx-auto mt-6 max-w-xs rounded-md border border-ink/10 bg-paper-dim px-5 py-4">
          <p className="text-xs uppercase tracking-wide text-slate">Ticket ID</p>
          <TicketChip ticketId={result.ticketId} className="mt-1 block text-base" />
          <div className="mt-3 flex items-center justify-center gap-3">
            <SeverityBadge severity={result.severity} />
            <span className="text-xs text-slate">{result.category}</span>
          </div>
        </div>
        <div className="mt-8 flex justify-center gap-3">
          <Button variant="secondary" onClick={resetForm}>
            Report another fault
          </Button>
          <Button onClick={() => navigate("/school/tickets")}>View my tickets</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xl">
      <p className="text-xs font-medium uppercase tracking-wide text-slate">
        {user?.school?.name}
      </p>
      <h1 className="mt-1 font-display text-2xl font-medium text-ink">Report a fault</h1>
      <p className="mt-1.5 text-sm text-slate">
        Five short steps. A photo is required so works officers can assess severity without a site visit.
      </p>

      {/* Step indicator */}
      <ol className="mt-7 flex items-center gap-2">
        {STEPS.map((label, i) => (
          <li key={label} className="flex flex-1 items-center gap-2">
            <div
              className={`flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full text-xs font-medium ${
                i < step
                  ? "bg-verdant text-paper"
                  : i === step
                  ? "bg-ink text-paper"
                  : "bg-ink/10 text-ink/40"
              }`}
            >
              {i + 1}
            </div>
            {i < STEPS.length - 1 && (
              <div className={`h-px flex-1 ${i < step ? "bg-verdant" : "bg-ink/10"}`} />
            )}
          </li>
        ))}
      </ol>
      <p className="mt-2 text-xs font-medium uppercase tracking-wide text-slate">
        Step {step + 1} of {STEPS.length} &middot; {STEPS[step]}
      </p>

      <div className="mt-6 min-h-[280px] rounded-md border border-ink/10 bg-white p-6">
        {step === 0 && (
          <div>
            <p className="mb-4 text-sm font-medium text-ink">What kind of defect is this?</p>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {CATEGORIES.map((c) => {
                const Icon = CATEGORY_ICONS[c];
                const active = category === c;
                return (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setCategory(c)}
                    className={`focus-ring flex flex-col items-center gap-2 rounded-md border px-3 py-4 text-sm transition-colors ${
                      active
                        ? "border-ink bg-ink text-paper"
                        : "border-ink/15 text-ink-soft hover:border-ink/40"
                    }`}
                  >
                    <Icon size={20} strokeWidth={1.6} />
                    {c}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {step === 1 && (
          <div>
            <p className="mb-4 text-sm font-medium text-ink">How urgent is it?</p>
            <div className="flex flex-col gap-3">
              {SEVERITIES.map((s) => {
                const active = severity === s;
                const copy = {
                  Low: "Cosmetic or minor issue. No immediate safety risk.",
                  Medium: "Needs attention soon; affects comfort or function.",
                  Critical: "Immediate safety hazard to pupils or staff.",
                }[s];
                return (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSeverity(s)}
                    className={`focus-ring flex items-center justify-between rounded-md border px-4 py-3 text-left transition-colors ${
                      active ? "border-ink bg-ink/[0.03]" : "border-ink/15 hover:border-ink/40"
                    }`}
                  >
                    <span>
                      <SeverityBadge severity={s} className="mb-1" />
                      <span className="block text-xs text-slate">{copy}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="flex flex-col gap-4">
            {schoolsList.length > 0 && (
              <label className="flex flex-col gap-1.5">
                <span className="text-sm font-medium text-ink">School</span>
                <select
                  value={selectedSchoolId}
                  onChange={(e) => setSelectedSchoolId(e.target.value)}
                  className="focus-ring rounded border border-ink/20 bg-white px-3 py-2.5 text-sm text-ink"
                >
                  <option value="">-- Select school --</option>
                  {schoolsList.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.district || "Bwari"})
                    </option>
                  ))}
                </select>
              </label>
            )}
            <label className="flex flex-col gap-1.5">
              <span className="text-sm font-medium text-ink">Facility location</span>
              <input
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. Primary 3A, Block B"
                className="focus-ring rounded border border-ink/20 px-3 py-2.5 text-sm placeholder:text-ink/30"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="text-sm font-medium text-ink">Describe the defect</span>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={5}
                placeholder="What happened, and what makes it urgent?"
                className="focus-ring resize-none rounded border border-ink/20 px-3 py-2.5 text-sm placeholder:text-ink/30"
              />
            </label>
          </div>
        )}

        {step === 3 && (
          <div>
            <p className="mb-4 text-sm font-medium text-ink">Attach a photo of the damage</p>
            {photoPreview ? (
              <div className="relative inline-block">
                <img
                  src={photoPreview}
                  alt="Defect preview"
                  className="h-56 w-full rounded-md border border-ink/10 object-cover"
                />
                <button
                  type="button"
                  onClick={() => {
                    setPhotoFile(null);
                    setPhotoPreview(null);
                  }}
                  className="focus-ring absolute right-2 top-2 rounded-full bg-ink/80 p-1.5 text-paper hover:bg-ink"
                >
                  <X size={14} />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="focus-ring flex h-56 w-full flex-col items-center justify-center gap-2 rounded-md border-2 border-dashed border-ink/20 text-slate hover:border-ink/40"
              >
                <Camera size={28} strokeWidth={1.5} />
                <span className="text-sm">Tap to take or upload a photo</span>
                <span className="text-xs">JPG or PNG, up to 5MB</span>
              </button>
            )}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              className="hidden"
              onChange={(e) => handlePhoto(e.target.files?.[0])}
            />
          </div>
        )}

        {step === 4 && (
          <div className="flex flex-col gap-4">
            <p className="text-sm font-medium text-ink">Review before submitting</p>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div className="col-span-2">
                <p className="text-xs uppercase tracking-wide text-slate">School</p>
                <p className="font-medium text-ink">
                  {schoolsList.find((s) => String(s.id) === String(effectiveSchoolId))?.name || user?.school?.name || "School selected"}
                </p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wide text-slate">Category</p>
                <p className="text-ink">{category}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wide text-slate">Severity</p>
                <SeverityBadge severity={severity} />
              </div>
              <div className="col-span-2">
                <p className="text-xs uppercase tracking-wide text-slate">Location</p>
                <p className="text-ink">{location}</p>
              </div>
              <div className="col-span-2">
                <p className="text-xs uppercase tracking-wide text-slate">Description</p>
                <p className="text-ink-soft">{description}</p>
              </div>
            </div>
            {photoPreview && (
              <img src={photoPreview} alt="Defect" className="h-40 w-full rounded-md object-cover" />
            )}
          </div>
        )}
      </div>

      {error && <p className="mt-3 rounded bg-signal-bg px-3 py-2 text-sm text-signal-dark">{error}</p>}

      <div className="mt-6 flex justify-between">
        <Button
          variant="secondary"
          onClick={() => setStep((s) => Math.max(0, s - 1))}
          disabled={step === 0}
        >
          Back
        </Button>
        {step < STEPS.length - 1 ? (
          <Button onClick={() => setStep((s) => s + 1)} disabled={!canAdvance[step]}>
            Continue
          </Button>
        ) : (
          <Button onClick={handleSubmit} disabled={submitting}>
            {submitting ? "Submitting…" : "Submit fault report"}
          </Button>
        )}
      </div>
    </div>
  );
}
