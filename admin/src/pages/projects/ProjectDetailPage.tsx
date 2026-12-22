import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, CheckCircle2, Layers, Plus, Send, Trash2 } from "lucide-react";
import {
  DELIVERABLE_STATUSES,
  PROJECT_PRIORITIES,
  PROJECT_STATUSES,
  PROJECT_STATUS_META,
  type DeliverableStatus,
  type ProjectPriority,
  type ProjectStatus,
} from "../../../../shared/constants.ts";
import type { PortfolioItem, ProjectDetail } from "../../../../shared/types/index.ts";
import { api } from "../../services/api.ts";
import { useAuth } from "../../hooks/useAuth.tsx";
import { useToast } from "../../hooks/useToast.tsx";
import { Badge, ConfirmModal, Field, LoadingBlock, PageHeader } from "../../components/UI.tsx";
import { formatCurrency, formatRelativeTime } from "../../utils/format.ts";

export function ProjectDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { can } = useAuth();
  const { notify } = useToast();
  const [project, setProject] = useState<ProjectDetail | null>(null);
  const [newDeliv, setNewDeliv] = useState("");
  const [noteBody, setNoteBody] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);

  const load = useCallback(async () => {
    if (!id) return;
    try {
      const res = await api.get<ProjectDetail>(`/projects/${id}`);
      setProject(res.data);
    } catch (err) {
      notify(err instanceof Error ? err.message : "Failed to load project.", "error");
    }
  }, [id, notify]);

  useEffect(() => {
    void load();
  }, [load]);

  const patchProject = async (patch: Record<string, unknown>) => {
    if (!id) return;
    try {
      await api.patch(`/projects/${id}`, patch);
      notify("Project updated.", "success");
      await load();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Update failed.", "error");
    }
  };

  const addDeliverable = async (e: FormEvent) => {
    e.preventDefault();
    if (!id || !newDeliv.trim()) return;
    await api.post(`/projects/${id}/deliverables`, { title: newDeliv.trim() });
    setNewDeliv("");
    await load();
  };

  const updateDeliverable = async (deliverableId: string, status: DeliverableStatus) => {
    if (!id) return;
    await api.patch(`/projects/${id}/deliverables/${deliverableId}`, { status });
    await load();
  };

  const addNote = async (e: FormEvent) => {
    e.preventDefault();
    if (!id || !noteBody.trim()) return;
    await api.post(`/projects/${id}/notes`, { body: noteBody.trim() });
    setNoteBody("");
    await load();
  };

  const convertToPortfolio = async (publishImmediately: boolean) => {
    if (!id) return;
    try {
      const res = await api.post<PortfolioItem>(`/projects/${id}/convert-portfolio`, {
        publishImmediately,
      });
      notify(
        publishImmediately && can("portfolio.publish")
          ? `Published "${res.data.title}" live to your public website!`
          : `Created portfolio draft: ${res.data.title}.`,
        "success"
      );
      await load();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Conversion failed.", "error");
    }
  };

  const deleteProject = async () => {
    if (!id) return;
    await api.del(`/projects/${id}`);
    notify("Project deleted.", "success");
    navigate("/projects");
  };

  if (!project) {
    return <div className="card"><LoadingBlock rows={6} /></div>;
  }

  return (
    <>
      <Link to="/projects" className="btn btn-ghost btn-sm" style={{ marginBottom: 10 }}>
        <ArrowLeft size={14} /> Back to Projects
      </Link>

      <PageHeader
        title={project.name}
        subtitle={`${project.clientName} · ${project.category} · Budget ${formatCurrency(project.budget, project.currency)}`}
        actions={
          <>
            <Badge tone={PROJECT_STATUS_META[project.status].tone}>{PROJECT_STATUS_META[project.status].label}</Badge>
            {can("projects.convert") && project.status === "completed" && !project.portfolioItemId && (
              <>
                <button type="button" className="btn btn-secondary" onClick={() => void convertToPortfolio(false)}>
                  <Layers size={15} /> Save Portfolio Draft
                </button>
                {can("portfolio.publish") && (
                  <button type="button" className="btn btn-primary" onClick={() => void convertToPortfolio(true)}>
                    <Layers size={15} /> Publish to Public Site
                  </button>
                )}
              </>
            )}
            {project.portfolioItemId && (
              <Link to="/portfolio" className="btn btn-secondary btn-sm">
                <CheckCircle2 size={14} /> Portfolio Linked
              </Link>
            )}
            {can("projects.delete") && (
              <button type="button" className="btn btn-danger" onClick={() => setConfirmDelete(true)}>
                <Trash2 size={15} /> Delete
              </button>
            )}
          </>
        }
      />

      <div className="grid-2" style={{ alignItems: "start" }}>
        <div className="stack">
          <div className="card card-pad stack">
            <h2 className="card-title">Status &amp; Schedule</h2>
            <div className="form-grid">
              <Field label="Status">
                <select className="select" value={project.status} disabled={!can("projects.write")} onChange={(e) => void patchProject({ status: e.target.value as ProjectStatus })}>
                  {PROJECT_STATUSES.map((s) => <option key={s} value={s}>{PROJECT_STATUS_META[s].label}</option>)}
                </select>
              </Field>
              <Field label="Priority">
                <select className="select" value={project.priority} disabled={!can("projects.write")} onChange={(e) => void patchProject({ priority: e.target.value as ProjectPriority })}>
                  {PROJECT_PRIORITIES.map((p) => <option key={p} value={p}>{p}</option>)}
                </select>
              </Field>
              <Field label="Deadline">
                <input className="input" type="date" value={project.deadline ?? ""} disabled={!can("projects.write")} onChange={(e) => void patchProject({ deadline: e.target.value })} />
              </Field>
              <Field label={`Progress (${project.progressPct}%)`}>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={project.progressPct}
                  disabled={!can("projects.write")}
                  onChange={(e) => void patchProject({ progressPct: Number(e.target.value) })}
                />
              </Field>
            </div>
            {project.description && (
              <p className="muted" style={{ margin: "6px 0 0", whiteSpace: "pre-wrap" }}>{project.description}</p>
            )}
          </div>

          <div className="card card-pad stack">
            <h2 className="card-title">Deliverables</h2>
            {can("projects.write") && (
              <form onSubmit={addDeliverable} className="row">
                <input className="input" placeholder="Add deliverable item..." value={newDeliv} onChange={(e) => setNewDeliv(e.target.value)} />
                <button type="submit" className="btn btn-primary btn-sm"><Plus size={14} /> Add</button>
              </form>
            )}
            {project.deliverables.length === 0 ? (
              <div className="muted">No deliverables added yet.</div>
            ) : (
              <div className="stack-sm">
                {project.deliverables.map((d) => (
                  <div key={d.id} className="row-between" style={{ padding: "8px 10px", border: "1px solid var(--border)", borderRadius: 8 }}>
                    <span style={{ fontSize: 13, textDecoration: d.status === "done" ? "line-through" : "none", color: d.status === "done" ? "var(--text-secondary)" : "var(--text)" }}>
                      {d.title}
                    </span>
                    <select
                      className="select"
                      style={{ width: 120, height: 28, fontSize: 12 }}
                      value={d.status}
                      disabled={!can("projects.write")}
                      onChange={(e) => void updateDeliverable(d.id, e.target.value as DeliverableStatus)}
                    >
                      {DELIVERABLE_STATUSES.map((s) => <option key={s} value={s}>{s.replace("_", " ")}</option>)}
                    </select>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="stack">
          <div className="card card-pad stack">
            <h2 className="card-title">Internal Notes</h2>
            {can("projects.write") && (
              <form onSubmit={addNote} className="stack-sm">
                <textarea className="textarea" placeholder="Record milestone feedback or client notes..." value={noteBody} onChange={(e) => setNoteBody(e.target.value)} style={{ minHeight: 70 }} />
                <button type="submit" className="btn btn-primary btn-sm" style={{ alignSelf: "flex-end" }}>
                  <Send size={13} /> Add Note
                </button>
              </form>
            )}
            {project.notes.length === 0 ? (
              <div className="muted">No notes yet.</div>
            ) : (
              <div className="stack-sm">
                {project.notes.map((n) => (
                  <div key={n.id} style={{ padding: 10, borderRadius: 8, background: "var(--bg)", border: "1px solid var(--border)" }}>
                    <div style={{ fontSize: 13, whiteSpace: "pre-wrap" }}>{n.body}</div>
                    <div className="subtle" style={{ marginTop: 4 }}>{n.authorName || "Member"} · {formatRelativeTime(n.createdAt)}</div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="card card-pad stack">
            <h2 className="card-title">Project History</h2>
            {project.history.length === 0 ? (
              <div className="muted">No audit history yet.</div>
            ) : (
              <div className="timeline">
                {project.history.map((h) => (
                  <div key={h.id} className="timeline-item">
                    <span className="timeline-dot" />
                    <div>
                      <div style={{ fontSize: 13 }}>{h.summary}</div>
                      <div className="subtle">{h.actorName || "System"} · {formatRelativeTime(h.createdAt)}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {confirmDelete && (
        <ConfirmModal
          title="Delete Project"
          message={`Delete "${project.name}" and its deliverables/notes?`}
          confirmLabel="Delete"
          onCancel={() => setConfirmDelete(false)}
          onConfirm={() => void deleteProject()}
        />
      )}
    </>
  );
}
