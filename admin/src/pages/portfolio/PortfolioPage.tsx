import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { Edit3, ExternalLink, Image as ImageIcon, Layers, Plus, Star, Trash2, Upload, X } from "lucide-react";
import { DIVISIONS, DIVISION_META, type Division } from "../../../../shared/constants.ts";
import type { MediaAsset, PortfolioItem } from "../../../../shared/types/index.ts";
import { api } from "../../services/api.ts";
import { useAuth } from "../../hooks/useAuth.tsx";
import { useToast } from "../../hooks/useToast.tsx";
import { Badge, ConfirmModal, EmptyState, Field, LoadingBlock, Modal, PageHeader } from "../../components/UI.tsx";
import { slugifyInput } from "../../utils/format.ts";

const WORK_CATEGORY_OPTIONS = [
  "Websites",
  "Branding",
  "E-commerce",
  "Automation",
  "Custom software",
] as const;

export function PortfolioPage() {
  const { can } = useAuth();
  const { notify } = useToast();
  const [items, setItems] = useState<PortfolioItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<PortfolioItem | "new" | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<PortfolioItem | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get<PortfolioItem[]>("/content/portfolio");
      setItems(res.data);
    } catch (err) {
      notify(err instanceof Error ? err.message : "Failed to load portfolio.", "error");
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => {
    const t = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(t);
  }, [load]);

  const togglePublish = async (item: PortfolioItem) => {
    try {
      await api.patch(`/content/portfolio/${item.id}`, {
        status: item.status === "published" ? "draft" : "published",
      });
      notify(
        item.status === "published"
          ? "Removed from public website (set to draft)."
          : "Published live to your public website!",
        "success"
      );
      await load();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Publish failed.", "error");
    }
  };

  const toggleFeatured = async (item: PortfolioItem) => {
    await api.patch(`/content/portfolio/${item.id}`, { isFeatured: !item.isFeatured });
    await load();
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    await api.del(`/content/portfolio/${deleteTarget.id}`);
    setDeleteTarget(null);
    notify("Portfolio item deleted.", "success");
    await load();
  };

  return (
    <>
      <PageHeader
        title="Work & Portfolio (Public Website)"
        subtitle="Add your projects and case studies here — published items appear automatically on your live website under /work and the homepage."
        actions={can("portfolio.write") ? (
          <button type="button" className="btn btn-primary" onClick={() => setEditing("new")}>
            <Plus size={15} /> Add Work to Website
          </button>
        ) : undefined}
      />

      {loading ? (
        <div className="card"><LoadingBlock rows={5} /></div>
      ) : items.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={<Layers size={20} />}
            title="No custom work published yet"
            description="Add your real client work with a cover image and click Publish — it will appear immediately on your public website alongside existing concept studies."
            action={can("portfolio.write") ? (
              <button type="button" className="btn btn-primary" onClick={() => setEditing("new")}>
                <Plus size={15} /> Add Your First Project
              </button>
            ) : undefined}
          />
        </div>
      ) : (
        <div className="grid-auto">
          {items.map((item) => {
            const cover = item.images?.[0]?.publicUrl ?? null;
            return (
              <div key={item.id} className="card" style={{ overflow: "hidden", display: "flex", flexDirection: "column" }}>
                <div
                  style={{
                    height: 152,
                    background: "var(--surface-muted)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    overflow: "hidden",
                    position: "relative",
                  }}
                >
                  {cover ? (
                    <img src={cover} alt={item.title} loading="lazy" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                  ) : (
                    <ImageIcon size={28} color="var(--text-tertiary)" />
                  )}
                  <div style={{ position: "absolute", top: 10, left: 10, display: "flex", gap: 6, flexWrap: "wrap" }}>
                    <Badge tone={item.status === "published" ? "green" : "neutral"}>
                      {item.status === "published" ? "Live" : "Draft"}
                    </Badge>
                    <Badge tone={DIVISION_META[item.division ?? "studio"].tone}>
                      {DIVISION_META[item.division ?? "studio"].shortLabel}
                    </Badge>
                    {item.isConceptStudy && <Badge tone="amber">Concept Study</Badge>}
                  </div>
                  <button
                    type="button"
                    className="btn btn-secondary btn-icon"
                    style={{ position: "absolute", top: 8, right: 8, width: 28, height: 28 }}
                    onClick={() => void toggleFeatured(item)}
                    title="Toggle featured"
                  >
                    <Star size={14} fill={item.isFeatured ? "#D69A35" : "none"} color={item.isFeatured ? "#D69A35" : "var(--text-tertiary)"} />
                  </button>
                </div>

                <div className="card-pad stack" style={{ flex: 1 }}>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 15 }}>{item.title}</div>
                    <div className="muted">{item.clientName || "Client Project"} · {item.category}</div>
                  </div>
                  <p className="muted" style={{ margin: 0, lineHeight: 1.45 }}>
                    {item.description.slice(0, 120)}{item.description.length > 120 ? "…" : ""}
                  </p>
                  <div className="row-between" style={{ marginTop: "auto", flexWrap: "wrap", gap: 6 }}>
                    <div className="row" style={{ gap: 6 }}>
                      {can("portfolio.publish") && (
                        <button type="button" className="btn btn-secondary btn-sm" onClick={() => void togglePublish(item)}>
                          {item.status === "published" ? "Unpublish" : "Publish Live"}
                        </button>
                      )}
                      {item.status === "published" && (
                        <a
                          href={`/work/${item.slug}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-ghost btn-sm"
                        >
                          View <ExternalLink size={12} />
                        </a>
                      )}
                    </div>
                    <div className="row" style={{ gap: 2 }}>
                      {can("portfolio.write") && (
                        <button type="button" className="btn btn-ghost btn-icon" onClick={() => setEditing(item)} aria-label="Edit">
                          <Edit3 size={15} />
                        </button>
                      )}
                      {can("portfolio.delete") && (
                        <button type="button" className="btn btn-ghost btn-icon" onClick={() => setDeleteTarget(item)} aria-label="Delete">
                          <Trash2 size={15} color="var(--danger)" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {editing && (
        <PortfolioModal
          initial={editing === "new" ? null : editing}
          onClose={() => setEditing(null)}
          onSaved={() => { setEditing(null); void load(); }}
        />
      )}
      {deleteTarget && (
        <ConfirmModal
          title="Delete Portfolio Entry"
          message={`Delete "${deleteTarget.title}" from the database and public website?`}
          confirmLabel="Delete"
          onCancel={() => setDeleteTarget(null)}
          onConfirm={() => void handleDelete()}
        />
      )}
    </>
  );
}

function PortfolioModal({
  initial,
  onClose,
  onSaved,
}: {
  initial: PortfolioItem | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const { can } = useAuth();
  const { notify } = useToast();
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [title, setTitle] = useState(initial?.title ?? "");
  const [slug, setSlug] = useState(initial?.slug ?? "");
  const [clientName, setClientName] = useState(initial?.clientName ?? "");
  const [category, setCategory] = useState(initial?.category ?? "Websites");
  const [division, setDivision] = useState<Division>(initial?.division ?? "studio");
  const [isConceptStudy, setIsConceptStudy] = useState(initial?.isConceptStudy ?? false);
  const [isFeatured, setIsFeatured] = useState(initial?.isFeatured ?? true);
  const [status, setStatus] = useState<"draft" | "published">(
    initial?.status ?? (can("portfolio.publish") ? "published" : "draft")
  );
  const [description, setDescription] = useState(initial?.description ?? "");
  const [challenge, setChallenge] = useState(initial?.caseStudyContent?.challenge ?? "");
  const [approach, setApproach] = useState(initial?.caseStudyContent?.approach ?? "");
  const [servicesText, setServicesText] = useState((initial?.servicesProvided ?? []).join(", "));
  const [deliverablesText, setDeliverablesText] = useState((initial?.caseStudyContent?.deliverables ?? []).join("\n"));
  const [architectureText, setArchitectureText] = useState((initial?.caseStudyContent?.architecture ?? []).join("\n"));
  const [resultsText, setResultsText] = useState((initial?.results ?? []).join("\n"));
  const [imageIds, setImageIds] = useState<string[]>(initial?.imageIds ?? []);
  const [previewUrl, setPreviewUrl] = useState<string | null>(initial?.images?.[0]?.publicUrl ?? null);
  const [uploading, setUploading] = useState(false);
  const [busy, setBusy] = useState(false);

  const handleImageUpload = async (file: File) => {
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("assetType", "image");
      fd.append("folder", "portfolio");
      fd.append("isPublic", "true");
      fd.append("title", title || file.name);
      const res = await api.post<MediaAsset>("/media/upload", fd);
      setImageIds([res.data.id]);
      setPreviewUrl(res.data.publicUrl || res.data.signedUrl || null);
      notify("Cover image uploaded!", "success");
    } catch (err) {
      notify(err instanceof Error ? err.message : "Image upload failed.", "error");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const payload = {
      title,
      slug: slug || slugifyInput(title),
      division,
      clientName,
      category,
      isConceptStudy,
      isFeatured,
      status: can("portfolio.publish") ? status : "draft",
      description,
      imageIds,
      servicesProvided: servicesText.split(",").map((s) => s.trim()).filter(Boolean),
      caseStudyContent: {
        ...initial?.caseStudyContent,
        challenge,
        approach,
        deliverables: deliverablesText.split(/\r?\n/).map((s) => s.trim()).filter(Boolean),
        architecture: architectureText.split(/\r?\n/).map((s) => s.trim()).filter(Boolean),
      },
      results: resultsText.split(/\r?\n/).map((s) => s.trim()).filter(Boolean),
    };
    try {
      if (initial) await api.patch(`/content/portfolio/${initial.id}`, payload);
      else await api.post("/content/portfolio", payload);
      notify(
        payload.status === "published"
          ? "Saved and published live to your public website!"
          : "Saved as draft.",
        "success"
      );
      onSaved();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Save failed.", "error");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal
      title={initial ? `Edit ${initial.title}` : "Add Work to Public Website"}
      wide
      onClose={onClose}
      footer={
        <>
          <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button type="submit" form="pf-form" className="btn btn-primary" disabled={busy || uploading}>
            {busy ? "Saving..." : status === "published" ? "Save & Publish Live" : "Save Draft"}
          </button>
        </>
      }
    >
      <form id="pf-form" onSubmit={handleSubmit} className="form-grid">
        <div className="field span-2">
          <span className="field-label">Cover Image (JPG, PNG, WebP, AVIF — max 5 MB)</span>
          <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp,image/avif" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) void handleImageUpload(f); }} />
          <div className="row" style={{ gap: 12, alignItems: "center", flexWrap: "wrap" }}>
            {previewUrl ? (
              <div style={{ position: "relative", width: 180, height: 102, borderRadius: 10, overflow: "hidden", border: "1px solid var(--border)" }}>
                <img src={previewUrl} alt="Cover preview" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                <button
                  type="button"
                  className="btn btn-secondary btn-icon"
                  style={{ position: "absolute", top: 4, right: 4, width: 24, height: 24 }}
                  onClick={() => { setImageIds([]); setPreviewUrl(null); }}
                  aria-label="Remove image"
                >
                  <X size={13} />
                </button>
              </div>
            ) : (
              <div style={{ width: 180, height: 102, borderRadius: 10, border: "1px dashed var(--border-strong)", background: "var(--bg)", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--text-tertiary)" }}>
                <ImageIcon size={24} />
              </div>
            )}
            <button type="button" className="btn btn-secondary" disabled={uploading} onClick={() => fileRef.current?.click()}>
              <Upload size={15} /> {uploading ? "Uploading..." : previewUrl ? "Replace Image" : "Upload Cover Image"}
            </button>
          </div>
        </div>

        <Field label="Project Title *">
          <input className="input" value={title} onChange={(e) => { setTitle(e.target.value); if (!initial) setSlug(slugifyInput(e.target.value)); }} required />
        </Field>
        <Field label="URL Slug *">
          <input className="input mono" value={slug} onChange={(e) => setSlug(e.target.value)} required />
        </Field>
        <Field label="Client / Industry">
          <input className="input" value={clientName} onChange={(e) => setClientName(e.target.value)} placeholder="e.g. Acme Retail" />
        </Field>
        <Field label="Division">
          <select className="select" value={division} onChange={(e) => setDivision(e.target.value as Division)}>
            {DIVISIONS.map((d) => <option key={d} value={d}>{DIVISION_META[d].label}</option>)}
          </select>
        </Field>
        <Field label="Category">
          <select className="select" value={category} onChange={(e) => setCategory(e.target.value)}>
            {WORK_CATEGORY_OPTIONS.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </Field>
        <Field label="Services Provided (comma-separated)" span2>
          <input className="input" value={servicesText} onChange={(e) => setServicesText(e.target.value)} placeholder="Web Development, UI/UX Design, AI Automation" />
        </Field>
        <Field label="Summary Description *" span2>
          <textarea className="textarea" value={description} onChange={(e) => setDescription(e.target.value)} required />
        </Field>
        <Field label="The Challenge"><textarea className="textarea" value={challenge} onChange={(e) => setChallenge(e.target.value)} /></Field>
        <Field label="Design & Systems Direction"><textarea className="textarea" value={approach} onChange={(e) => setApproach(e.target.value)} /></Field>
        <Field label="Deliverables (one per line)"><textarea className="textarea" value={deliverablesText} onChange={(e) => setDeliverablesText(e.target.value)} /></Field>
        <Field label="Architecture Highlights (one per line)"><textarea className="textarea" value={architectureText} onChange={(e) => setArchitectureText(e.target.value)} /></Field>
        <Field label="Verified Results (one per line)" span2 hint="Only list verified, real client outcomes.">
          <textarea className="textarea" value={resultsText} onChange={(e) => setResultsText(e.target.value)} />
        </Field>

        <Field label="Visibility on Public Website">
          <select className="select" value={status} disabled={!can("portfolio.publish")} onChange={(e) => setStatus(e.target.value as "draft" | "published")}>
            <option value="published">Published — Live on Public Website</option>
            <option value="draft">Draft — Hidden in Admin Only</option>
          </select>
        </Field>
        <div className="stack-sm" style={{ justifyContent: "center" }}>
          <label className="row" style={{ fontSize: 13 }}>
            <input type="checkbox" checked={isFeatured} onChange={(e) => setIsFeatured(e.target.checked)} />
            Featured project
          </label>
          <label className="row" style={{ fontSize: 13 }}>
            <input type="checkbox" checked={isConceptStudy} onChange={(e) => setIsConceptStudy(e.target.checked)} />
            Label as Concept Study (uncheck for real client work)
          </label>
        </div>
      </form>
    </Modal>
  );
}
