import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { FolderKanban, LayoutGrid, Plus, Search, Table2 } from "lucide-react";
import {
  PROJECT_PRIORITIES,
  PROJECT_STATUSES,
  PROJECT_STATUS_META,
  SERVICE_OPTION_DEFAULTS,
  type ProjectPriority,
  type ProjectStatus,
} from "../../../../shared/constants.ts";
import type { PaginationMeta, ProfileSummary, Project } from "../../../../shared/types/index.ts";
import { api } from "../../services/api.ts";
import { useAuth } from "../../hooks/useAuth.tsx";
import { useToast } from "../../hooks/useToast.tsx";
import { Badge, EmptyState, Field, LoadingBlock, Modal, PageHeader, Pagination } from "../../components/UI.tsx";
import { formatCurrency, formatDate } from "../../utils/format.ts";

export function ProjectsPage() {
  const { can } = useAuth();
  const { notify } = useToast();
  const [view, setView] = useState<"table" | "cards">("cards");
  const [projects, setProjects] = useState<Project[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | undefined>();
  const [team, setTeam] = useState<ProfileSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [createOpen, setCreateOpen] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams({ page: String(page), pageSize: "20" });
      if (search.trim()) qs.set("search", search.trim());
      if (statusFilter !== "all") qs.set("status", statusFilter);
      const res = await api.get<Project[]>(`/projects?${qs}`);
      setProjects(res.data);
      setMeta(res.meta);
    } catch (err) {
      notify(err instanceof Error ? err.message : "Failed to load projects.", "error");
    } finally {
      setLoading(false);
    }
  }, [page, search, statusFilter, notify]);

  useEffect(() => {
    const t = window.setTimeout(() => void load(), 160);
    return () => window.clearTimeout(t);
  }, [load]);

  useEffect(() => {
    void api.get<ProfileSummary[]>("/settings/team").then((r) => setTeam(r.data)).catch(() => {});
  }, []);

  return (
    <>
      <PageHeader
        title="Projects"
        subtitle="Manage client engagements, deliverables, deadlines, and portfolio conversions."
        actions={
          <>
            <div className="tabs">
              <button type="button" className={`tab-btn ${view === "cards" ? "active" : ""}`} onClick={() => setView("cards")}>
                <LayoutGrid size={14} /> Cards
              </button>
              <button type="button" className={`tab-btn ${view === "table" ? "active" : ""}`} onClick={() => setView("table")}>
                <Table2 size={14} /> Table
              </button>
            </div>
            {can("projects.write") && (
              <button type="button" className="btn btn-primary" onClick={() => setCreateOpen(true)}>
                <Plus size={15} /> New Project
              </button>
            )}
          </>
        }
      />

      <div className="toolbar">
        <div className="search-box">
          <Search size={15} />
          <input className="input" placeholder="Search project, client, category..." value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
        </div>
        <select className="select" style={{ width: 170 }} value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}>
          <option value="all">All Statuses</option>
          {PROJECT_STATUSES.map((s) => <option key={s} value={s}>{PROJECT_STATUS_META[s].label}</option>)}
        </select>
      </div>

      {loading ? (
        <div className="card"><LoadingBlock rows={5} /></div>
      ) : projects.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={<FolderKanban size={20} />}
            title="No projects found"
            description="Create a project directly or convert a qualified lead from the CRM."
            action={can("projects.write") ? (
              <button type="button" className="btn btn-primary" onClick={() => setCreateOpen(true)}>
                <Plus size={15} /> Create Project
              </button>
            ) : undefined}
          />
        </div>
      ) : view === "cards" ? (
        <div className="stack">
          <div className="grid-auto">
            {projects.map((p) => (
              <Link key={p.id} to={`/projects/${p.id}`} className="card card-pad stack" style={{ transition: "border-color 140ms" }}>
                <div className="row-between">
                  <Badge tone={PROJECT_STATUS_META[p.status].tone}>{PROJECT_STATUS_META[p.status].label}</Badge>
                  <Badge tone={p.priority === "urgent" ? "red" : p.priority === "high" ? "amber" : "neutral"}>{p.priority}</Badge>
                </div>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 15 }}>{p.name}</div>
                  <div className="muted">{p.clientName} · {p.category}</div>
                </div>
                <div>
                  <div className="row-between subtle" style={{ marginBottom: 4 }}>
                    <span>Progress</span>
                    <span style={{ fontWeight: 600, color: "var(--text)" }}>{p.progressPct}%</span>
                  </div>
                  <div className="progress"><span style={{ width: `${p.progressPct}%` }} /></div>
                </div>
                <div className="row-between subtle">
                  <span>Due {formatDate(p.deadline)}</span>
                  <span>{p.deliverablesDoneCount ?? 0}/{p.deliverablesCount ?? 0} deliverables</span>
                </div>
              </Link>
            ))}
          </div>
          <Pagination meta={meta} onPage={setPage} />
        </div>
      ) : (
        <div className="card" style={{ overflow: "hidden" }}>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Project</th>
                  <th>Client</th>
                  <th>Category</th>
                  <th>Status</th>
                  <th>Priority</th>
                  <th>Progress</th>
                  <th>Budget</th>
                  <th>Deadline</th>
                </tr>
              </thead>
              <tbody>
                {projects.map((p) => (
                  <tr key={p.id}>
                    <td>
                      <Link to={`/projects/${p.id}`} style={{ fontWeight: 600, color: "var(--primary)" }}>{p.name}</Link>
                      {p.isDemo && <div style={{ marginTop: 2 }}><Badge tone="amber">DEMO</Badge></div>}
                    </td>
                    <td>{p.clientName}</td>
                    <td className="muted">{p.category}</td>
                    <td><Badge tone={PROJECT_STATUS_META[p.status].tone}>{PROJECT_STATUS_META[p.status].label}</Badge></td>
                    <td><Badge tone={p.priority === "urgent" ? "red" : p.priority === "high" ? "amber" : "neutral"}>{p.priority}</Badge></td>
                    <td style={{ minWidth: 110 }}>
                      <div className="row" style={{ gap: 6 }}>
                        <div className="progress" style={{ flex: 1 }}><span style={{ width: `${p.progressPct}%` }} /></div>
                        <span className="subtle">{p.progressPct}%</span>
                      </div>
                    </td>
                    <td className="muted">{formatCurrency(p.budget, p.currency)}</td>
                    <td className="muted">{formatDate(p.deadline)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination meta={meta} onPage={setPage} />
        </div>
      )}

      {createOpen && (
        <CreateProjectModal
          team={team}
          onClose={() => setCreateOpen(false)}
          onCreated={() => { setCreateOpen(false); void load(); }}
        />
      )}
    </>
  );
}

function CreateProjectModal({
  team,
  onClose,
  onCreated,
}: {
  team: ProfileSummary[];
  onClose: () => void;
  onCreated: () => void;
}) {
  const { notify } = useToast();
  const [name, setName] = useState("");
  const [clientName, setClientName] = useState("");
  const [clientEmail, setClientEmail] = useState("");
  const [clientPhone, setClientPhone] = useState("");
  const [category, setCategory] = useState<string>(SERVICE_OPTION_DEFAULTS[0]);
  const [status, setStatus] = useState<ProjectStatus>("planning");
  const [priority, setPriority] = useState<ProjectPriority>("medium");
  const [budget, setBudget] = useState("");
  const [currency, setCurrency] = useState<"INR" | "USD">("INR");
  const [startDate, setStartDate] = useState("");
  const [deadline, setDeadline] = useState("");
  const [description, setDescription] = useState("");
  const [memberIds, setMemberIds] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);

  const toggleMember = (id: string) =>
    setMemberIds((prev) => (prev.includes(id) ? prev.filter((m) => m !== id) : [...prev, id]));

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await api.post("/projects", {
        name,
        clientName,
        clientEmail,
        clientPhone,
        category,
        status,
        priority,
        budget: budget ? Number(budget) : null,
        currency,
        startDate,
        deadline,
        description,
        memberIds,
      });
      notify("Project created.", "success");
      onCreated();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Failed to create project.", "error");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal
      title="New Client Project"
      wide
      onClose={onClose}
      footer={
        <>
          <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button type="submit" form="create-proj-form" className="btn btn-primary" disabled={busy}>
            {busy ? "Creating..." : "Create Project"}
          </button>
        </>
      }
    >
      <form id="create-proj-form" onSubmit={handleSubmit} className="form-grid">
        <Field label="Project Name *"><input className="input" value={name} onChange={(e) => setName(e.target.value)} required /></Field>
        <Field label="Client Name *"><input className="input" value={clientName} onChange={(e) => setClientName(e.target.value)} required /></Field>
        <Field label="Client Email"><input className="input" type="email" value={clientEmail} onChange={(e) => setClientEmail(e.target.value)} /></Field>
        <Field label="Client Phone"><input className="input" value={clientPhone} onChange={(e) => setClientPhone(e.target.value)} /></Field>
        <Field label="Category">
          <select className="select" value={category} onChange={(e) => setCategory(e.target.value)}>
            {SERVICE_OPTION_DEFAULTS.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </Field>
        <Field label="Status">
          <select className="select" value={status} onChange={(e) => setStatus(e.target.value as ProjectStatus)}>
            {PROJECT_STATUSES.map((s) => <option key={s} value={s}>{PROJECT_STATUS_META[s].label}</option>)}
          </select>
        </Field>
        <Field label="Priority">
          <select className="select" value={priority} onChange={(e) => setPriority(e.target.value as ProjectPriority)}>
            {PROJECT_PRIORITIES.map((p) => <option key={p} value={p}>{p}</option>)}
          </select>
        </Field>
        <Field label="Budget">
          <div className="row">
            <select className="select" style={{ width: 88 }} value={currency} onChange={(e) => setCurrency(e.target.value as "INR" | "USD")}>
              <option value="INR">INR</option>
              <option value="USD">USD</option>
            </select>
            <input className="input" type="number" min="0" value={budget} onChange={(e) => setBudget(e.target.value)} placeholder="Optional" />
          </div>
        </Field>
        <Field label="Start Date"><input className="input" type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} /></Field>
        <Field label="Deadline"><input className="input" type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} /></Field>
        <Field label="Description" span2><textarea className="textarea" value={description} onChange={(e) => setDescription(e.target.value)} /></Field>
        {team.length > 0 && (
          <div className="field span-2">
            <span className="field-label">Assign Team Members</span>
            <div className="row" style={{ flexWrap: "wrap", gap: 6 }}>
              {team.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => toggleMember(m.id)}
                  className={`btn btn-sm ${memberIds.includes(m.id) ? "btn-primary" : "btn-secondary"}`}
                >
                  {m.fullName}
                </button>
              ))}
            </div>
          </div>
        )}
      </form>
    </Modal>
  );
}
