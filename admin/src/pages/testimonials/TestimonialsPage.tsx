import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Edit3, MessageSquareQuote, Plus, Star, Trash2 } from "lucide-react";
import type { Testimonial } from "../../../../shared/types/index.ts";
import { api } from "../../services/api.ts";
import { useAuth } from "../../hooks/useAuth.tsx";
import { useToast } from "../../hooks/useToast.tsx";
import { Badge, ConfirmModal, EmptyState, Field, LoadingBlock, Modal, PageHeader } from "../../components/UI.tsx";

export function TestimonialsPage() {
  const { can } = useAuth();
  const { notify } = useToast();
  const [items, setItems] = useState<Testimonial[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Testimonial | "new" | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Testimonial | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get<Testimonial[]>("/content/testimonials");
      setItems(res.data);
    } catch (err) {
      notify(err instanceof Error ? err.message : "Failed to load testimonials.", "error");
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => { void load(); }, [load]);

  const togglePublish = async (t: Testimonial) => {
    await api.patch(`/content/testimonials/${t.id}`, {
      status: t.status === "published" ? "draft" : "published",
    });
    notify("Testimonial visibility updated.", "success");
    await load();
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    await api.del(`/content/testimonials/${deleteTarget.id}`);
    setDeleteTarget(null);
    notify("Testimonial deleted.", "success");
    await load();
  };

  return (
    <>
      <PageHeader
        title="Testimonials"
        subtitle="Only published, permission-approved client reviews appear publicly. Never fabricate quotes or ratings."
        actions={can("testimonials.write") ? (
          <button type="button" className="btn btn-primary" onClick={() => setEditing("new")}>
            <Plus size={15} /> Add Verified Quote
          </button>
        ) : undefined}
      />

      {loading ? (
        <div className="card"><LoadingBlock rows={4} /></div>
      ) : items.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={<MessageSquareQuote size={20} />}
            title="No client testimonials yet"
            description="Add real, permission-approved quotes as projects complete. Drafts remain private until published."
          />
        </div>
      ) : (
        <div className="grid-auto">
          {items.map((t) => (
            <div key={t.id} className="card card-pad stack">
              <div className="row-between">
                <Badge tone={t.status === "published" ? "green" : "neutral"}>{t.status}</Badge>
                {t.rating && (
                  <span className="row subtle" style={{ gap: 2 }}>
                    <Star size={13} fill="#D69A35" color="#D69A35" /> {t.rating}/5
                  </span>
                )}
              </div>
              <p style={{ margin: 0, fontSize: 13.5, lineHeight: 1.55 }}>&ldquo;{t.quote}&rdquo;</p>
              <div className="subtle">
                <strong style={{ color: "var(--text)" }}>{t.clientName}</strong>
                {t.designation ? ` · ${t.designation}` : ""}
                {t.company ? `, ${t.company}` : ""}
              </div>
              <div className="row-between">
                {can("testimonials.publish") ? (
                  <button type="button" className="btn btn-secondary btn-sm" onClick={() => void togglePublish(t)}>
                    {t.status === "published" ? "Unpublish" : "Publish"}
                  </button>
                ) : <span />}
                <div className="row">
                  {can("testimonials.write") && (
                    <button type="button" className="btn btn-ghost btn-icon" onClick={() => setEditing(t)}><Edit3 size={15} /></button>
                  )}
                  {can("testimonials.delete") && (
                    <button type="button" className="btn btn-ghost btn-icon" onClick={() => setDeleteTarget(t)}><Trash2 size={15} color="var(--danger)" /></button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {editing && (
        <TestimonialModal
          initial={editing === "new" ? null : editing}
          onClose={() => setEditing(null)}
          onSaved={() => { setEditing(null); void load(); }}
        />
      )}
      {deleteTarget && (
        <ConfirmModal
          title="Delete Testimonial"
          message={`Delete quote from "${deleteTarget.clientName}"?`}
          confirmLabel="Delete"
          onCancel={() => setDeleteTarget(null)}
          onConfirm={() => void handleDelete()}
        />
      )}
    </>
  );
}

function TestimonialModal({
  initial,
  onClose,
  onSaved,
}: {
  initial: Testimonial | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const { can } = useAuth();
  const { notify } = useToast();
  const [clientName, setClientName] = useState(initial?.clientName ?? "");
  const [company, setCompany] = useState(initial?.company ?? "");
  const [designation, setDesignation] = useState(initial?.designation ?? "");
  const [quote, setQuote] = useState(initial?.quote ?? "");
  const [rating, setRating] = useState(initial?.rating ? String(initial.rating) : "");
  const [isFeatured, setIsFeatured] = useState(initial?.isFeatured ?? true);
  const [status, setStatus] = useState<"draft" | "published">(
    initial?.status ?? (can("testimonials.publish") ? "published" : "draft")
  );
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const payload = {
      clientName,
      company,
      designation,
      quote,
      rating: rating ? Number(rating) : null,
      isFeatured,
      status: can("testimonials.publish") ? status : "draft",
    };
    try {
      if (initial) await api.patch(`/content/testimonials/${initial.id}`, payload);
      else await api.post("/content/testimonials", payload);
      notify(payload.status === "published" ? "Testimonial published live!" : "Testimonial saved as draft.", "success");
      onSaved();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Save failed.", "error");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal
      title={initial ? "Edit Testimonial" : "Add Verified Testimonial"}
      onClose={onClose}
      footer={
        <>
          <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button type="submit" form="tm-form" className="btn btn-primary" disabled={busy}>
            {busy ? "Saving..." : status === "published" ? "Save & Publish Live" : "Save Draft"}
          </button>
        </>
      }
    >
      <form id="tm-form" onSubmit={handleSubmit} className="form-grid">
        <Field label="Client Name *"><input className="input" value={clientName} onChange={(e) => setClientName(e.target.value)} required /></Field>
        <Field label="Company"><input className="input" value={company} onChange={(e) => setCompany(e.target.value)} /></Field>
        <Field label="Designation"><input className="input" value={designation} onChange={(e) => setDesignation(e.target.value)} /></Field>
        <Field label="Rating (optional)">
          <select className="select" value={rating} onChange={(e) => setRating(e.target.value)}>
            <option value="">No rating</option>
            {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} / 5</option>)}
          </select>
        </Field>
        <Field label="Verified Quote *" span2><textarea className="textarea" value={quote} onChange={(e) => setQuote(e.target.value)} required /></Field>
        <Field label="Visibility">
          <select className="select" value={status} disabled={!can("testimonials.publish")} onChange={(e) => setStatus(e.target.value as "draft" | "published")}>
            <option value="published">Published — Live on Website</option>
            <option value="draft">Draft — Hidden</option>
          </select>
        </Field>
        <label className="row" style={{ fontSize: 13, alignSelf: "end", paddingBottom: 8 }}>
          <input type="checkbox" checked={isFeatured} onChange={(e) => setIsFeatured(e.target.checked)} />
          Feature this testimonial
        </label>
      </form>
    </Modal>
  );
}
