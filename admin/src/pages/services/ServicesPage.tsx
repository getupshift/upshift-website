import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Briefcase, Edit3, Plus, Trash2 } from "lucide-react";
import { DIVISIONS, DIVISION_META, SERVICE_CATEGORIES, type Division } from "../../../../shared/constants.ts";
import type { ServiceRecord } from "../../../../shared/types/index.ts";
import { api } from "../../services/api.ts";
import { useAuth } from "../../hooks/useAuth.tsx";
import { useToast } from "../../hooks/useToast.tsx";
import { Badge, ConfirmModal, EmptyState, Field, LoadingBlock, Modal, PageHeader } from "../../components/UI.tsx";
import { slugifyInput } from "../../utils/format.ts";

export function ServicesPage() {
  const { can } = useAuth();
  const { notify } = useToast();
  const [services, setServices] = useState<ServiceRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<ServiceRecord | "new" | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ServiceRecord | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get<ServiceRecord[]>("/content/services");
      setServices(res.data);
    } catch (err) {
      notify(err instanceof Error ? err.message : "Failed to load services.", "error");
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => { void load(); }, [load]);

  const togglePublish = async (svc: ServiceRecord) => {
    try {
      await api.patch(`/content/services/${svc.id}`, {
        status: svc.status === "published" ? "draft" : "published",
      });
      notify(`Service ${svc.status === "published" ? "unpublished" : "published"}.`, "success");
      await load();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Action failed.", "error");
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    await api.del(`/content/services/${deleteTarget.id}`);
    setDeleteTarget(null);
    notify("Service deleted.", "success");
    await load();
  };

  return (
    <>
      <PageHeader
        title="Services"
        subtitle="Manage service catalog entries, features, benefits, pricing, SEO metadata, and publish states."
        actions={can("services.write") ? (
          <button type="button" className="btn btn-primary" onClick={() => setEditing("new")}>
            <Plus size={15} /> Add Service
          </button>
        ) : undefined}
      />

      {loading ? (
        <div className="card"><LoadingBlock rows={5} /></div>
      ) : services.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={<Briefcase size={20} />}
            title="No CMS services stored yet"
            description="Your existing public website keeps serving its static 13 services safely. Add services here to manage them in PostgreSQL."
            action={can("services.write") ? (
              <button type="button" className="btn btn-primary" onClick={() => setEditing("new")}>
                <Plus size={15} /> Create Service
              </button>
            ) : undefined}
          />
        </div>
      ) : (
        <div className="card" style={{ overflow: "hidden" }}>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Service</th>
                  <th>Division</th>
                  <th>Category</th>
                  <th>Slug</th>
                  <th>Pricing</th>
                  <th>Status</th>
                  <th style={{ width: 190 }} />
                </tr>
              </thead>
              <tbody>
                {services.map((s) => (
                  <tr key={s.id}>
                    <td>
                      <div style={{ fontWeight: 600 }}>{s.name}</div>
                      <div className="subtle truncate" style={{ maxWidth: 260 }}>{s.tagline || s.description}</div>
                    </td>
                    <td>
                      <Badge tone={DIVISION_META[s.division ?? "parent"].tone}>
                        {DIVISION_META[s.division ?? "parent"].shortLabel}
                      </Badge>
                    </td>
                    <td className="muted">{s.category}</td>
                    <td className="mono muted">/{s.slug}</td>
                    <td className="muted">{s.pricingInfo || "Custom quote"}</td>
                    <td>
                      <Badge tone={s.status === "published" ? "green" : "neutral"}>{s.status}</Badge>
                    </td>
                    <td>
                      <div className="row" style={{ justifyContent: "flex-end" }}>
                        {can("services.publish") && (
                          <button type="button" className="btn btn-secondary btn-sm" onClick={() => void togglePublish(s)}>
                            {s.status === "published" ? "Unpublish" : "Publish"}
                          </button>
                        )}
                        {can("services.write") && (
                          <button type="button" className="btn btn-ghost btn-icon" onClick={() => setEditing(s)} aria-label="Edit">
                            <Edit3 size={15} />
                          </button>
                        )}
                        {can("services.delete") && (
                          <button type="button" className="btn btn-ghost btn-icon" onClick={() => setDeleteTarget(s)} aria-label="Delete">
                            <Trash2 size={15} color="var(--danger)" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {editing && (
        <ServiceModal
          initial={editing === "new" ? null : editing}
          onClose={() => setEditing(null)}
          onSaved={() => { setEditing(null); void load(); }}
        />
      )}

      {deleteTarget && (
        <ConfirmModal
          title="Delete Service"
          message={`Delete "${deleteTarget.name}"?`}
          confirmLabel="Delete"
          onCancel={() => setDeleteTarget(null)}
          onConfirm={() => void handleDelete()}
        />
      )}
    </>
  );
}

function ServiceModal({
  initial,
  onClose,
  onSaved,
}: {
  initial: ServiceRecord | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const { notify } = useToast();
  const [name, setName] = useState(initial?.name ?? "");
  const [slug, setSlug] = useState(initial?.slug ?? "");
  const [category, setCategory] = useState(initial?.category ?? SERVICE_CATEGORIES[0]);
  const [division, setDivision] = useState<Division>(initial?.division ?? "parent");
  const [tagline, setTagline] = useState(initial?.tagline ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [featuresText, setFeaturesText] = useState((initial?.features ?? []).join("\n"));
  const [benefitsText, setBenefitsText] = useState((initial?.benefits ?? []).join("\n"));
  const [pricingInfo, setPricingInfo] = useState(initial?.pricingInfo ?? "");
  const [seoTitle, setSeoTitle] = useState(initial?.seoTitle ?? "");
  const [seoDescription, setSeoDescription] = useState(initial?.seoDescription ?? "");
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const payload = {
      name,
      slug: slug || slugifyInput(name),
      division,
      category,
      tagline,
      description,
      features: featuresText.split(/\r?\n/).map((s) => s.trim()).filter(Boolean),
      benefits: benefitsText.split(/\r?\n/).map((s) => s.trim()).filter(Boolean),
      pricingInfo,
      seoTitle,
      seoDescription,
      status: initial?.status ?? "draft",
    };
    try {
      if (initial) {
        await api.patch(`/content/services/${initial.id}`, payload);
      } else {
        await api.post("/content/services", payload);
      }
      notify(initial ? "Service updated." : "Service created.", "success");
      onSaved();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Save failed.", "error");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal
      title={initial ? `Edit ${initial.name}` : "New Service"}
      wide
      onClose={onClose}
      footer={
        <>
          <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button type="submit" form="svc-form" className="btn btn-primary" disabled={busy}>
            {busy ? "Saving..." : "Save Service"}
          </button>
        </>
      }
    >
      <form id="svc-form" onSubmit={handleSubmit} className="form-grid">
        <Field label="Service Name *">
          <input className="input" value={name} onChange={(e) => { setName(e.target.value); if (!initial) setSlug(slugifyInput(e.target.value)); }} required />
        </Field>
        <Field label="Slug *">
          <input className="input mono" value={slug} onChange={(e) => setSlug(e.target.value)} required />
        </Field>
        <Field label="Division">
          <select className="select" value={division} onChange={(e) => setDivision(e.target.value as Division)}>
            {DIVISIONS.map((d) => <option key={d} value={d}>{DIVISION_META[d].label}</option>)}
          </select>
        </Field>
        <Field label="Category">
          <select className="select" value={category} onChange={(e) => setCategory(e.target.value)}>
            {SERVICE_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </Field>
        <Field label="Pricing Info"><input className="input" value={pricingInfo} onChange={(e) => setPricingInfo(e.target.value)} placeholder="e.g. Starting at ₹75,000" /></Field>
        <Field label="Tagline" span2><input className="input" value={tagline} onChange={(e) => setTagline(e.target.value)} /></Field>
        <Field label="Description *" span2><textarea className="textarea" value={description} onChange={(e) => setDescription(e.target.value)} required /></Field>
        <Field label="Features (one per line)"><textarea className="textarea" value={featuresText} onChange={(e) => setFeaturesText(e.target.value)} /></Field>
        <Field label="Benefits (one per line)"><textarea className="textarea" value={benefitsText} onChange={(e) => setBenefitsText(e.target.value)} /></Field>
        <Field label="SEO Title"><input className="input" value={seoTitle} onChange={(e) => setSeoTitle(e.target.value)} /></Field>
        <Field label="SEO Description"><input className="input" value={seoDescription} onChange={(e) => setSeoDescription(e.target.value)} /></Field>
      </form>
    </Modal>
  );
}
