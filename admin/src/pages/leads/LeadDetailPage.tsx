import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, FolderPlus, Send, Trash2 } from "lucide-react";
import {
  DIVISIONS,
  DIVISION_META,
  LEAD_SOURCE_LABELS,
  LEAD_STATUSES,
  LEAD_STATUS_META,
  type Division,
  type LeadStatus,
} from "../../../../shared/constants.ts";
import type { Lead, LeadActivity, ProfileSummary, Project } from "../../../../shared/types/index.ts";
import { api } from "../../services/api.ts";
import { useAuth } from "../../hooks/useAuth.tsx";
import { useToast } from "../../hooks/useToast.tsx";
import { Badge, ConfirmModal, Field, LoadingBlock, PageHeader } from "../../components/UI.tsx";
import { formatDate, formatDateTime, formatRelativeTime } from "../../utils/format.ts";

export function LeadDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { can } = useAuth();
  const { notify } = useToast();
  const [lead, setLead] = useState<Lead | null>(null);
  const [activities, setActivities] = useState<LeadActivity[]>([]);
  const [team, setTeam] = useState<ProfileSummary[]>([]);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const load = useCallback(async () => {
    if (!id) return;
    try {
      const res = await api.get<{ lead: Lead; activities: LeadActivity[] }>(`/leads/${id}`);
      setLead(res.data.lead);
      setActivities(res.data.activities);
    } catch (err) {
      notify(err instanceof Error ? err.message : "Could not load lead.", "error");
    }
  }, [id, notify]);

  useEffect(() => {
    void load();
    void api.get<ProfileSummary[]>("/settings/team").then((r) => setTeam(r.data)).catch(() => {});
  }, [load]);

  const updateLead = async (patch: Record<string, unknown>) => {
    if (!id) return;
    try {
      await api.patch(`/leads/${id}`, patch);
      notify("Lead updated.", "success");
      await load();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Update failed.", "error");
    }
  };

  const addNote = async (e: FormEvent) => {
    e.preventDefault();
    if (!id || !note.trim()) return;
    setBusy(true);
    try {
      await api.post(`/leads/${id}/notes`, { body: note.trim() });
      setNote("");
      notify("Internal note added.", "success");
      await load();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Failed to save note.", "error");
    } finally {
      setBusy(false);
    }
  };

  const convertToProject = async () => {
    if (!id) return;
    setBusy(true);
    try {
      const res = await api.post<Project>(`/leads/${id}/convert`);
      notify("Converted lead to a new project.", "success");
      navigate(`/projects/${res.data.id}`);
    } catch (err) {
      notify(err instanceof Error ? err.message : "Conversion failed.", "error");
    } finally {
      setBusy(false);
    }
  };

  const deleteLead = async () => {
    if (!id) return;
    await api.del(`/leads/${id}`);
    notify("Lead deleted.", "success");
    navigate("/leads");
  };

  if (!lead) {
    return (
      <>
        <Link to="/leads" className="btn btn-ghost btn-sm" style={{ marginBottom: 12 }}>
          <ArrowLeft size={14} /> Back to Leads
        </Link>
        <div className="card"><LoadingBlock rows={5} /></div>
      </>
    );
  }

  return (
    <>
      <Link to="/leads" className="btn btn-ghost btn-sm" style={{ marginBottom: 10 }}>
        <ArrowLeft size={14} /> Back to Leads
      </Link>

      <PageHeader
        title={lead.fullName}
        subtitle={`${lead.referenceId ?? "No ref"} · ${LEAD_SOURCE_LABELS[lead.source]} · Received ${formatDateTime(lead.createdAt)}`}
        actions={
          <>
            {lead.isDemo && <Badge tone="amber">DEMO</Badge>}
            <Badge tone={DIVISION_META[lead.division ?? "parent"].tone}>
              {DIVISION_META[lead.division ?? "parent"].label}
            </Badge>
            <Badge tone={LEAD_STATUS_META[lead.status].tone}>{LEAD_STATUS_META[lead.status].label}</Badge>
            {can("projects.write") && lead.status !== "converted" && (
              <button type="button" className="btn btn-primary" disabled={busy} onClick={convertToProject}>
                <FolderPlus size={15} /> Convert to Project
              </button>
            )}
            {can("leads.delete") && (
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
            <h2 className="card-title">Lead Details</h2>
            <div className="form-grid">
              <div>
                <div className="subtle">Email</div>
                <div style={{ fontWeight: 500 }}>{lead.email || "—"}</div>
              </div>
              <div>
                <div className="subtle">Phone</div>
                <div style={{ fontWeight: 500 }}>{lead.phone || "—"}</div>
              </div>
              <div>
                <div className="subtle">Company</div>
                <div style={{ fontWeight: 500 }}>{lead.company || "—"}</div>
              </div>
              <div>
                <div className="subtle">Required Service</div>
                <div style={{ fontWeight: 500 }}>{lead.requiredService}</div>
              </div>
              <div>
                <div className="subtle">Budget Range</div>
                <div style={{ fontWeight: 500 }}>{lead.budgetRange || "Not specified"}</div>
              </div>
              <div>
                <div className="subtle">Consent Recorded</div>
                <div style={{ fontWeight: 500 }}>
                  {lead.consentAccepted ? `Yes (${formatDate(lead.consentTimestamp)})` : "No / Manual"}
                </div>
              </div>
            </div>
            <hr className="divider" />
            <div>
              <div className="subtle" style={{ marginBottom: 6, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.04em" }}>
                Requirements &amp; Project Brief
              </div>
              <div
                style={{
                  background: "var(--bg)",
                  border: "1px solid var(--border)",
                  borderRadius: 10,
                  padding: "12px 14px",
                  whiteSpace: "pre-wrap",
                  color: "var(--text)",
                  lineHeight: 1.6,
                }}
              >
                {lead.description || "No requirements or project description provided."}
              </div>
            </div>
            {lead.metadata && Object.keys(lead.metadata).length > 0 && (
              <>
                <hr className="divider" />
                <div>
                  <div className="subtle" style={{ marginBottom: 6, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.04em" }}>
                    Division-Specific Context
                  </div>
                  <div className="form-grid">
                    {Object.entries(lead.metadata).map(([k, v]) => (
                      <div key={k}>
                        <div className="subtle">{k}</div>
                        <div style={{ fontWeight: 500, wordBreak: "break-word" }}>{String(v)}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>

          {can("leads.write") && (
            <div className="card card-pad stack">
              <h2 className="card-title">Workflow Controls</h2>
              <div className="form-grid">
                <Field label="Division">
                  <select
                    className="select"
                    value={lead.division ?? "parent"}
                    onChange={(e) => void updateLead({ division: e.target.value as Division })}
                  >
                    {DIVISIONS.map((d) => (
                      <option key={d} value={d}>{DIVISION_META[d].label}</option>
                    ))}
                  </select>
                </Field>
                <Field label="Pipeline Status">
                  <select
                    className="select"
                    value={lead.status}
                    onChange={(e) => void updateLead({ status: e.target.value as LeadStatus })}
                  >
                    {LEAD_STATUSES.map((s) => (
                      <option key={s} value={s}>{LEAD_STATUS_META[s].label}</option>
                    ))}
                  </select>
                </Field>
                <Field label="Assigned Team Member">
                  <select
                    className="select"
                    value={lead.assignedTo ?? ""}
                    onChange={(e) => void updateLead({ assignedTo: e.target.value || null })}
                  >
                    <option value="">Unassigned</option>
                    {team.map((m) => (
                      <option key={m.id} value={m.id}>{m.fullName}</option>
                    ))}
                  </select>
                </Field>
                <Field label="Follow-Up Date" span2>
                  <input
                    className="input"
                    type="date"
                    value={lead.followUpDate ?? ""}
                    onChange={(e) => void updateLead({ followUpDate: e.target.value })}
                  />
                </Field>
              </div>
            </div>
          )}
        </div>

        <div className="card card-pad stack">
          <h2 className="card-title">Chronological Activity Timeline</h2>
          {can("leads.write") && (
            <form onSubmit={addNote} className="stack-sm">
              <textarea
                className="textarea"
                placeholder="Add an internal call summary, pricing note, or next step..."
                value={note}
                onChange={(e) => setNote(e.target.value)}
                style={{ minHeight: 74 }}
              />
              <button type="submit" className="btn btn-primary btn-sm" disabled={busy || !note.trim()} style={{ alignSelf: "flex-end" }}>
                <Send size={13} /> Save Note
              </button>
            </form>
          )}
          <hr className="divider" style={{ margin: "6px 0" }} />
          {activities.length === 0 ? (
            <div className="muted">No activity recorded yet.</div>
          ) : (
            <div className="timeline">
              {activities.map((a) => (
                <div key={a.id} className="timeline-item">
                  <span className="timeline-dot" />
                  <div>
                    <div style={{ fontSize: 13, whiteSpace: "pre-wrap" }}>{a.summary}</div>
                    <div className="subtle">
                      {a.actorName || "System"} · {formatRelativeTime(a.createdAt)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {confirmDelete && (
        <ConfirmModal
          title="Delete Lead"
          message={`Permanently delete "${lead.fullName}"?`}
          confirmLabel="Delete"
          onCancel={() => setConfirmDelete(false)}
          onConfirm={() => void deleteLead()}
        />
      )}
    </>
  );
}
