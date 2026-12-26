import { useEffect, useRef, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft, MapPin, ImageOff, Camera, X } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { getFault, updateFaultStatus } from "../../api/faultsApi";
import { formatApiError, resolveMediaUrl, getResolutionPhotoUrl } from "../../api/client";
import { ROLES, STATUSES } from "../../api/mockData";
import StatusBadge from "../../components/StatusBadge";
import SeverityBadge from "../../components/SeverityBadge";
import TicketChip from "../../components/TicketChip";
import Button from "../../components/Button";

const NEXT_STATUS = {
  REPORTED: ["UNDER_REVIEW", "REJECTED"],
  UNDER_REVIEW: ["INSPECTED", "REJECTED"],
  INSPECTED: ["WORK_IN_PROGRESS", "REJECTED"],
  WORK_IN_PROGRESS: ["RESOLVED"],
  RESOLVED: [],
  REJECTED: [],
};

const STATUS_LABELS = STATUSES.reduce((acc, s) => {
  acc[s] = s.replace(/_/g, " ").toLowerCase();
  return acc;
}, {});

const backPathFor = (role) => (role === ROLES.SCHOOL_ADMIN ? "/school/tickets" : "/lea/triage");

export default function TicketDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const fileInputRef = useRef(null);

  const [fault, setFault] = useState(null);
  const [loading, setLoading] = useState(true);
  const [nextStatus, setNextStatus] = useState("");
  const [note, setNote] = useState("");
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const refreshFault = async () => {
    setLoading(true);
    try {
      const data = await getFault(id);
      setFault(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    getFault(id).then((data) => {
      if (active) {
        setFault(data);
        setLoading(false);
      }
    });
    return () => {
      active = false;
    };
  }, [id]);

  const canManage = user?.role === ROLES.LEA_OFFICER && fault;
  const options = fault ? NEXT_STATUS[fault.status] || [] : [];
  const resolutionPhotoUrl = getResolutionPhotoUrl(fault);

  const clearPhoto = () => {
    setPhotoFile(null);
    setPhotoPreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleStatusSelect = (status) => {
    setNextStatus(status);
    setError("");
    if (status !== "RESOLVED") {
      clearPhoto();
    }
  };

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

  const submitTransition = async () => {
    if (!nextStatus || !note.trim()) {
      setError("Choose a status and add a short note before saving.");
      return;
    }
    if (nextStatus === "RESOLVED" && !photoFile) {
      setError("Please attach a photo of the completed repair before marking this ticket resolved.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      await updateFaultStatus({
        faultId: fault.id,
        status: nextStatus,
        note,
        officer: user,
        photoFile: nextStatus === "RESOLVED" ? photoFile : null,
      });
      setNote("");
      setNextStatus("");
      clearPhoto();
      await refreshFault();
    } catch (e) {
      setError(formatApiError(e, "Could not update this ticket."));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <p className="text-sm text-slate">Loading ticket…</p>;
  if (!fault) return <p className="text-sm text-slate">Ticket not found.</p>;

  const reportedPhotoUrl = resolveMediaUrl(fault.photoUrl || fault.photo_url || fault.photo);

  return (
    <div>
      <Link
        to={backPathFor(user?.role)}
        className="focus-ring inline-flex items-center gap-1.5 text-sm text-slate hover:text-ink"
      >
        <ArrowLeft size={15} /> Back
      </Link>

      <div className="mt-4 flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <TicketChip ticketId={fault.ticketId} className="text-sm" />
            <StatusBadge status={fault.status} />
          </div>
          <h1 className="mt-2 font-display text-2xl font-medium text-ink">{fault.location}</h1>
          <p className="mt-1 flex items-center gap-1.5 text-sm text-slate">
            <MapPin size={14} /> {fault.school?.name} &middot; {fault.school?.district}
          </p>
        </div>
        <SeverityBadge severity={fault.severity} className="text-sm" />
      </div>

      <div className="mt-6 grid gap-6 md:grid-cols-5">
        <div className="md:col-span-3">
          <div className="rounded-md border border-ink/10 bg-white p-5">
            <p className="text-xs font-medium uppercase tracking-wide text-slate">{fault.category}</p>
            <p className="mt-2 text-sm leading-relaxed text-ink-soft">{fault.description}</p>
            <p className="mt-4 text-xs text-slate">
              Reported by {fault.reporter?.name} on{" "}
              {new Date(fault.createdAt).toLocaleDateString("en-GB", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </p>
          </div>

          <div className={`mt-4 grid gap-4 ${resolutionPhotoUrl ? "sm:grid-cols-2" : "sm:grid-cols-1"}`}>
            <div className="overflow-hidden rounded-md border border-ink/10 bg-ink/5">
              <div className="border-b border-ink/10 bg-white px-4 py-2 text-xs font-medium uppercase tracking-wide text-slate">
                Before &middot; Reported defect
              </div>
              {reportedPhotoUrl ? (
                <img src={reportedPhotoUrl} alt="Reported defect" className="h-64 w-full object-cover" />
              ) : (
                <div className="flex h-64 flex-col items-center justify-center gap-2 text-slate">
                  <ImageOff size={26} strokeWidth={1.5} />
                  <p className="text-xs">Photo evidence attached at submission (prototype placeholder)</p>
                </div>
              )}
            </div>

            {resolutionPhotoUrl && (
              <div className="overflow-hidden rounded-md border border-verdant/30 bg-verdant-bg/20">
                <div className="border-b border-verdant/20 bg-white px-4 py-2 text-xs font-medium uppercase tracking-wide text-verdant-dark">
                  After &middot; Completed repair (Resolved)
                </div>
                <img
                  src={resolutionPhotoUrl}
                  alt="Completed building repair"
                  className="h-64 w-full object-cover"
                />
              </div>
            )}
          </div>

          {canManage && options.length > 0 && (
            <div className="mt-5 rounded-md border border-ink/10 bg-white p-5">
              <p className="text-sm font-medium text-ink">Update ticket status</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {options.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => handleStatusSelect(s)}
                    className={`focus-ring rounded-sm border px-3 py-1.5 text-xs font-medium capitalize transition-colors ${
                      nextStatus === s
                        ? "border-ink bg-ink text-paper"
                        : "border-ink/20 text-ink-soft hover:border-ink/40"
                    }`}
                  >
                    {STATUS_LABELS[s]}
                  </button>
                ))}
              </div>

              {nextStatus === "RESOLVED" && (
                <div className="mt-4">
                  <p className="mb-2 text-xs font-medium text-ink-soft">
                    Updated photo of the resolved building <span className="text-signal-dark">*</span>
                  </p>
                  {photoPreview ? (
                    <div className="relative">
                      <img
                        src={photoPreview}
                        alt="Completed repair preview"
                        className="h-48 w-full rounded-md border border-ink/10 object-cover"
                      />
                      <button
                        type="button"
                        onClick={clearPhoto}
                        aria-label="Remove repair photo"
                        className="focus-ring absolute right-2 top-2 rounded-full bg-ink/80 p-1.5 text-paper hover:bg-ink"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="focus-ring flex h-40 w-full flex-col items-center justify-center gap-1.5 rounded-md border-2 border-dashed border-ink/20 text-slate hover:border-ink/40"
                    >
                      <Camera size={24} strokeWidth={1.5} />
                      <span className="text-sm">Tap to take or upload updated building photo</span>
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

              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                rows={3}
                placeholder="Add an action note for this status change…"
                className="focus-ring mt-3 w-full resize-none rounded border border-ink/20 px-3 py-2 text-sm placeholder:text-ink/30"
              />
              {error && <p className="mt-2 text-xs text-signal-dark">{error}</p>}
              <Button onClick={submitTransition} disabled={saving} className="mt-3">
                {saving ? "Saving…" : "Save update"}
              </Button>
            </div>
          )}
        </div>

        <div className="md:col-span-2">
          <p className="mb-3 text-xs font-medium uppercase tracking-wide text-slate">
            Ticket lifecycle
          </p>
          <ol className="relative border-l border-ink/15 pl-5">
            <li className="mb-6">
              <span className="absolute -left-[5px] mt-1 h-2.5 w-2.5 rounded-full bg-ink" />
              <p className="text-sm font-medium text-ink">Reported</p>
              <p className="text-xs text-slate">
                {new Date(fault.createdAt).toLocaleString("en-GB", {
                  day: "numeric",
                  month: "short",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </p>
              <p className="mt-1 text-xs text-ink-soft">
                Submitted by {fault.reporter?.name}
              </p>
            </li>
            {(fault.logs || []).map((log) => (
              <li key={log.id} className="mb-6">
                <span className="absolute -left-[5px] mt-1 h-2.5 w-2.5 rounded-full bg-ink/60" />
                <p className="text-sm font-medium capitalize text-ink">{STATUS_LABELS[log.status]}</p>
                <p className="text-xs text-slate">
                  {new Date(log.createdAt).toLocaleString("en-GB", {
                    day: "numeric",
                    month: "short",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </p>
                <p className="mt-1 text-xs text-ink-soft">{log.note}</p>
                {(log.photoUrl || log.photo_url || log.photo || log.resolution_photo) && (
                  <img
                    src={resolveMediaUrl(log.photoUrl || log.photo_url || log.photo || log.resolution_photo)}
                    alt="Status update"
                    className="mt-2 h-28 w-full rounded border border-ink/10 object-cover"
                  />
                )}
                <p className="mt-1 text-[11px] text-slate">&mdash; {log.officer?.name}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}
