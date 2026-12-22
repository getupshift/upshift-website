import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Clapperboard, Plus, Radio, Trash2 } from "lucide-react";
import {
  VIDEO_ASPECT_RATIOS,
  VIDEO_OBJECTIVES,
  VIDEO_PLATFORMS,
  VIDEO_STYLES,
  VIDEO_STYLE_LABELS,
  type VideoAspectRatio,
  type VideoStyle,
} from "../../../../shared/constants.ts";
import type { Project, VideoProject, VideoProviderStatus } from "../../../../shared/types/index.ts";
import { api } from "../../services/api.ts";
import { useAuth } from "../../hooks/useAuth.tsx";
import { useToast } from "../../hooks/useToast.tsx";
import { Badge, ConfirmModal, EmptyState, Field, LoadingBlock, Modal, PageHeader } from "../../components/UI.tsx";
import { formatDate } from "../../utils/format.ts";

export function VideoStudioPage() {
  const { can } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();
  const [projects, setProjects] = useState<VideoProject[]>([]);
  const [clientProjects, setClientProjects] = useState<Project[]>([]);
  const [providers, setProviders] = useState<VideoProviderStatus[]>([]);
  const [loading, setLoading] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<VideoProject | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [vpRes, provRes] = await Promise.all([
        api.get<VideoProject[]>("/video/projects"),
        api.get<{ providers: VideoProviderStatus[] }>("/video/providers"),
      ]);
      setProjects(vpRes.data);
      setProviders(provRes.data.providers);
    } catch (err) {
      notify(err instanceof Error ? err.message : "Failed to load Video Studio.", "error");
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => {
    void load();
    void api.get<Project[]>("/projects?pageSize=100").then((r) => setClientProjects(r.data)).catch(() => {});
  }, [load]);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    await api.del(`/video/projects/${deleteTarget.id}`);
    setDeleteTarget(null);
    notify("Video project deleted.", "success");
    await load();
  };

  return (
    <>
      <PageHeader
        title="AI Video Ad Studio"
        subtitle="Create, script, assemble, and export video advertisements on a strict ₹0 free-tier workflow."
        actions={can("video.write") ? (
          <button type="button" className="btn btn-primary" onClick={() => setCreateOpen(true)}>
            <Plus size={15} /> New Video Ad
          </button>
        ) : undefined}
      />

      {/* Live Provider Availability */}
      <div className="card card-pad" style={{ marginBottom: 18 }}>
        <div className="row" style={{ marginBottom: 10, gap: 7 }}>
          <Radio size={15} color="var(--primary)" />
          <span style={{ fontWeight: 600, fontSize: 13 }}>Live Provider Availability (Free Tier Only)</span>
        </div>
        <div className="grid-3">
          {providers.map((p) => (
            <div key={p.id} style={{ padding: 12, borderRadius: 10, border: "1px solid var(--border)", background: "var(--bg)" }}>
              <div className="row-between" style={{ marginBottom: 4 }}>
                <span style={{ fontWeight: 600, fontSize: 12.5 }}>{p.name}</span>
                <Badge tone={p.availability === "available" ? "green" : p.availability === "not_configured" ? "neutral" : "amber"}>
                  {p.availability.replace("_", " ")}
                </Badge>
              </div>
              <div className="subtle" style={{ lineHeight: 1.45 }}>{p.message}</div>
            </div>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="card"><LoadingBlock rows={5} /></div>
      ) : projects.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={<Clapperboard size={20} />}
            title="No video ad projects yet"
            description="Start a 6-step ad campaign from brief and scriptwriting through scene uploads and export."
            action={can("video.write") ? (
              <button type="button" className="btn btn-primary" onClick={() => setCreateOpen(true)}>
                <Plus size={15} /> Create First Video Ad
              </button>
            ) : undefined}
          />
        </div>
      ) : (
        <div className="grid-auto">
          {projects.map((vp) => (
            <div key={vp.id} className="card card-pad stack">
              <div className="row-between">
                <Badge tone={vp.exportStatus === "exported" ? "green" : vp.generationStatus === "failed" ? "red" : "blue"}>
                  {vp.exportStatus === "exported" ? "Exported" : vp.generationStatus}
                </Badge>
                <span className="subtle mono">{vp.aspectRatio}</span>
              </div>
              <div>
                <Link to={`/video-studio/${vp.id}`} style={{ fontWeight: 600, fontSize: 15, color: "var(--text)" }}>
                  {vp.title}
                </Link>
                <div className="muted">
                  {vp.brandName} · {VIDEO_STYLE_LABELS[vp.visualStyle]}
                </div>
              </div>
              <div className="subtle">
                {vp.scenes?.length ?? 0} scene(s) · Created {formatDate(vp.createdAt)}
                {vp.linkedProjectName ? ` · Linked: ${vp.linkedProjectName}` : ""}
              </div>
              <div className="row-between" style={{ marginTop: "auto" }}>
                <Link to={`/video-studio/${vp.id}`} className="btn btn-secondary btn-sm">Open Studio</Link>
                {can("video.delete") && (
                  <button type="button" className="btn btn-ghost btn-icon" onClick={() => setDeleteTarget(vp)} aria-label="Delete">
                    <Trash2 size={14} color="var(--danger)" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {createOpen && (
        <CreateVideoModal
          clientProjects={clientProjects}
          onClose={() => setCreateOpen(false)}
          onCreated={(id) => {
            setCreateOpen(false);
            navigate(`/video-studio/${id}`);
          }}
        />
      )}

      {deleteTarget && (
        <ConfirmModal
          title="Delete Video Project"
          message={`Delete "${deleteTarget.title}" and all its scenes?`}
          confirmLabel="Delete"
          onCancel={() => setDeleteTarget(null)}
          onConfirm={() => void handleDelete()}
        />
      )}
    </>
  );
}

function CreateVideoModal({
  clientProjects,
  onClose,
  onCreated,
}: {
  clientProjects: Project[];
  onClose: () => void;
  onCreated: (id: string) => void;
}) {
  const { notify } = useToast();
  const [title, setTitle] = useState("");
  const [brandName, setBrandName] = useState("UPSHIFT");
  const [productService, setProductService] = useState("");
  const [description, setDescription] = useState("");
  const [targetAudience, setTargetAudience] = useState("");
  const [platform, setPlatform] = useState<string>(VIDEO_PLATFORMS[0]);
  const [objective, setObjective] = useState<string>(VIDEO_OBJECTIVES[1]);
  const [aspectRatio, setAspectRatio] = useState<VideoAspectRatio>("9:16");
  const [visualStyle, setVisualStyle] = useState<VideoStyle>("commercial");
  const [linkedProjectId, setLinkedProjectId] = useState("");
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await api.post<VideoProject>("/video/projects", {
        title,
        brandName,
        productService,
        description,
        targetAudience,
        platform,
        objective,
        aspectRatio,
        visualStyle,
        linkedProjectId: linkedProjectId || null,
      });
      notify("Video project created.", "success");
      onCreated(res.data.id);
    } catch (err) {
      notify(err instanceof Error ? err.message : "Create failed.", "error");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal
      title="New AI Video Ad Project"
      wide
      onClose={onClose}
      footer={
        <>
          <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button type="submit" form="vp-form" className="btn btn-primary" disabled={busy}>
            {busy ? "Creating..." : "Create & Open Studio"}
          </button>
        </>
      }
    >
      <form id="vp-form" onSubmit={handleSubmit} className="form-grid">
        <Field label="Ad Project Title *" span2><input className="input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Q1 Web Dev Reels Campaign" required /></Field>
        <Field label="Brand Name *"><input className="input" value={brandName} onChange={(e) => setBrandName(e.target.value)} required /></Field>
        <Field label="Product / Service *"><input className="input" value={productService} onChange={(e) => setProductService(e.target.value)} required /></Field>
        <Field label="Target Audience"><input className="input" value={targetAudience} onChange={(e) => setTargetAudience(e.target.value)} placeholder="e.g. SMB founders in India" /></Field>
        <Field label="Linked Client Project">
          <select className="select" value={linkedProjectId} onChange={(e) => setLinkedProjectId(e.target.value)}>
            <option value="">None (internal)</option>
            {clientProjects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
        </Field>
        <Field label="Advertising Platform">
          <select className="select" value={platform} onChange={(e) => setPlatform(e.target.value)}>
            {VIDEO_PLATFORMS.map((p) => <option key={p} value={p}>{p}</option>)}
          </select>
        </Field>
        <Field label="Objective">
          <select className="select" value={objective} onChange={(e) => setObjective(e.target.value)}>
            {VIDEO_OBJECTIVES.map((o) => <option key={o} value={o}>{o}</option>)}
          </select>
        </Field>
        <Field label="Aspect Ratio">
          <select className="select" value={aspectRatio} onChange={(e) => setAspectRatio(e.target.value as VideoAspectRatio)}>
            {VIDEO_ASPECT_RATIOS.map((r) => <option key={r} value={r}>{r}</option>)}
          </select>
        </Field>
        <Field label="Visual Style">
          <select className="select" value={visualStyle} onChange={(e) => setVisualStyle(e.target.value as VideoStyle)}>
            {VIDEO_STYLES.map((s) => <option key={s} value={s}>{VIDEO_STYLE_LABELS[s]}</option>)}
          </select>
        </Field>
        <Field label="Brief Description *" span2><textarea className="textarea" value={description} onChange={(e) => setDescription(e.target.value)} required /></Field>
      </form>
    </Modal>
  );
}
