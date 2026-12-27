import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import {
  Download,
  Kanban,
  Plus,
  Search,
  Table2,
  Trash2,
  Users,
} from "lucide-react";
import {
  BUDGET_OPTION_DEFAULTS,
  DIVISIONS,
  DIVISION_META,
  LEAD_SOURCES,
  LEAD_SOURCE_LABELS,
  LEAD_STATUSES,
  LEAD_STATUS_META,
  SERVICE_OPTION_DEFAULTS,
  type Division,
  type LeadSource,
  type LeadStatus,
} from "../../../../shared/constants.ts";
import type { Lead, PaginationMeta, ProfileSummary } from "../../../../shared/types/index.ts";
import { api, downloadProtectedFile } from "../../services/api.ts";
import { useAuth } from "../../hooks/useAuth.tsx";
import { useToast } from "../../hooks/useToast.tsx";
import {
  Badge,
  ConfirmModal,
  EmptyState,
  Field,
  LoadingBlock,
  Modal,
  PageHeader,
  Pagination,
} from "../../components/UI.tsx";
import { formatDate } from "../../utils/format.ts";

export function LeadsPage() {
  const { can } = useAuth();
  const { notify } = useToast();
  const [view, setView] = useState<"table" | "kanban">("table");
  const [leads, setLeads] = useState<Lead[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | undefined>();
  const [team, setTeam] = useState<ProfileSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [divisionFilter, setDivisionFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [serviceFilter, setServiceFilter] = useState("all");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [sort, setSort] = useState("created_at");
  const [dir, setDir] = useState<"desc" | "asc">("desc");
  const [createOpen, setCreateOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Lead | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams({
        page: String(view === "kanban" ? 1 : page),
        pageSize: String(view === "kanban" ? 100 : 20),
        sort,
        dir,
      });
      if (search.trim()) qs.set("search", search.trim());
      if (divisionFilter !== "all") qs.set("division", divisionFilter);
      if (statusFilter !== "all") qs.set("status", statusFilter);
      if (serviceFilter !== "all") qs.set("service", serviceFilter);
      if (dateFrom) qs.set("dateFrom", dateFrom);
      if (dateTo) qs.set("dateTo", dateTo);
      const res = await api.get<Lead[]>(`/leads?${qs}`);
      setLeads(res.data);
      setMeta(res.meta);
    } catch (err) {
      notify(err instanceof Error ? err.message : "Failed to load leads.", "error");
    } finally {
      setLoading(false);
    }
  }, [page, search, divisionFilter, statusFilter, serviceFilter, dateFrom, dateTo, sort, dir, view, notify]);

  useEffect(() => {
    const t = window.setTimeout(() => void load(), 180);
    return () => window.clearTimeout(t);
  }, [load]);

  useEffect(() => {
    void api.get<ProfileSummary[]>("/settings/team").then((r) => setTeam(r.data)).catch(() => {});
  }, []);

  const handleQuickStatus = async (leadId: string, nextStatus: LeadStatus) => {
    try {
      const res = await api.patch<Lead>(`/leads/${leadId}`, { status: nextStatus });
      setLeads((prev) => prev.map((l) => (l.id === leadId ? res.data : l)));
      notify(`Updated status to ${LEAD_STATUS_META[nextStatus].label}.`, "success");
    } catch (err) {
      notify(err instanceof Error ? err.message : "Could not update status.", "error");
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.del(`/leads/${deleteTarget.id}`);
      notify("Lead deleted.", "success");
      setDeleteTarget(null);
      await load();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Delete failed.", "error");
    } finally {
      setDeleting(false);
    }
  };

  const handleExport = async () => {
    try {
      const qs = new URLSearchParams();
      if (statusFilter !== "all") qs.set("status", statusFilter);
      if (divisionFilter !== "all") qs.set("division", divisionFilter);
      const suffix = qs.toString() ? `?${qs}` : "";
      await downloadProtectedFile(`/leads/export${suffix}`, `upshift-leads-${new Date().toISOString().slice(0, 10)}.csv`);
      notify("CSV export downloaded.", "success");
    } catch (err) {
      notify(err instanceof Error ? err.message : "Export failed.", "error");
    }
  };

  return (
    <>
      <PageHeader
        title="Leads CRM"
        subtitle="Track enquiries, pipeline stages, follow-ups, and conversions."
        actions={
          <>
            <div className="tabs">
              <button type="button" className={`tab-btn ${view === "table" ? "active" : ""}`} onClick={() => setView("table")}>
                <Table2 size={14} /> Table
              </button>
              <button type="button" className={`tab-btn ${view === "kanban" ? "active" : ""}`} onClick={() => setView("kanban")}>
                <Kanban size={14} /> Pipeline
              </button>
            </div>
            {can("leads.export") && (
              <button type="button" className="btn btn-secondary" onClick={handleExport}>
                <Download size={15} /> Export CSV
              </button>
            )}
            {can("leads.write") && (
              <button type="button" className="btn btn-primary" onClick={() => setCreateOpen(true)}>
                <Plus size={15} /> Add Lead
              </button>
            )}
          </>
        }
      />

      <div className="toolbar">
        <div className="search-box">
          <Search size={15} />
          <input
            className="input"
            placeholder="Search name, email, company, ref..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          />
        </div>
        <select className="select" style={{ width: 165 }} value={divisionFilter} onChange={(e) => { setDivisionFilter(e.target.value); setPage(1); }}>
          <option value="all">All Divisions</option>
          {DIVISIONS.map((d) => (
            <option key={d} value={d}>{DIVISION_META[d].label}</option>
          ))}
        </select>
        <select className="select" style={{ width: 160 }} value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}>
          <option value="all">All Statuses</option>
          {LEAD_STATUSES.map((s) => (
            <option key={s} value={s}>{LEAD_STATUS_META[s].label}</option>
          ))}
        </select>
        <select className="select" style={{ width: 200 }} value={serviceFilter} onChange={(e) => { setServiceFilter(e.target.value); setPage(1); }}>
          <option value="all">All Services</option>
          {SERVICE_OPTION_DEFAULTS.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
        <input
          className="input"
          type="date"
          style={{ width: 145 }}
          aria-label="Filter leads from date"
          value={dateFrom}
          onChange={(e) => { setDateFrom(e.target.value); setPage(1); }}
        />
        <input
          className="input"
          type="date"
          style={{ width: 145 }}
          aria-label="Filter leads to date"
          value={dateTo}
          onChange={(e) => { setDateTo(e.target.value); setPage(1); }}
        />
        <select
          className="select"
          style={{ width: 170 }}
          value={`${sort}:${dir}`}
          onChange={(e) => {
            const [s, d] = e.target.value.split(":");
            setSort(s);
            setDir(d === "asc" ? "asc" : "desc");
          }}
        >
          <option value="created_at:desc">Newest first</option>
          <option value="created_at:asc">Oldest first</option>
          <option value="full_name:asc">Name A–Z</option>
          <option value="follow_up_date:asc">Follow-up soonest</option>
        </select>
      </div>

      {loading ? (
        <div className="card"><LoadingBlock rows={6} /></div>
      ) : leads.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={<Users size={20} />}
            title="No leads match your view"
            description="Connect your public contact form webhook or add a lead manually to start tracking your pipeline."
            action={can("leads.write") ? (
              <button type="button" className="btn btn-primary" onClick={() => setCreateOpen(true)}>
                <Plus size={15} /> Add Lead
              </button>
            ) : undefined}
          />
        </div>
      ) : view === "table" ? (
        <div className="card" style={{ overflow: "hidden" }}>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Lead</th>
                  <th>Contact</th>
                  <th>Company</th>
                  <th>Division</th>
                  <th>Service</th>
                  <th>Requirements</th>
                  <th>Source</th>
                  <th>Status</th>
                  <th>Assigned</th>
                  <th>Received</th>
                  <th style={{ width: 60 }} />
                </tr>
              </thead>
              <tbody>
                {leads.map((lead) => (
                  <tr key={lead.id}>
                    <td>
                      <Link to={`/leads/${lead.id}`} style={{ fontWeight: 600, color: "var(--primary)" }}>
                        {lead.fullName}
                      </Link>
                      <div className="row" style={{ gap: 6, marginTop: 2 }}>
                        <span className="subtle mono">{lead.referenceId || "—"}</span>
                        {lead.isDemo && <Badge tone="amber">DEMO</Badge>}
                      </div>
                    </td>
                    <td>
                      <div style={{ fontSize: 12.5 }}>{lead.email || "—"}</div>
                      <div className="subtle">{lead.phone || ""}</div>
                    </td>
                    <td className="muted">{lead.company || "—"}</td>
                    <td>
                      <Badge tone={DIVISION_META[lead.division ?? "parent"].tone}>
                        {DIVISION_META[lead.division ?? "parent"].shortLabel}
                      </Badge>
                    </td>
                    <td>
                      <div style={{ fontWeight: 500 }}>{lead.requiredService}</div>
                      {lead.budgetRange && <div className="subtle">{lead.budgetRange}</div>}
                    </td>
                    <td style={{ maxWidth: 260 }}>
                      <div
                        className="muted"
                        title={lead.description ?? ""}
                        style={{
                          display: "-webkit-box",
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: "vertical",
                          overflow: "hidden",
                          lineHeight: 1.4,
                        }}
                      >
                        {lead.description || "No details provided."}
                      </div>
                    </td>
                    <td className="muted">{LEAD_SOURCE_LABELS[lead.source]}</td>
                    <td>
                      {can("leads.write") ? (
                        <select
                          className="select"
                          style={{ height: 28, fontSize: 12, padding: "0 8px", width: 132 }}
                          value={lead.status}
                          onChange={(e) => void handleQuickStatus(lead.id, e.target.value as LeadStatus)}
                        >
                          {LEAD_STATUSES.map((s) => (
                            <option key={s} value={s}>{LEAD_STATUS_META[s].label}</option>
                          ))}
                        </select>
                      ) : (
                        <Badge tone={LEAD_STATUS_META[lead.status].tone}>
                          {LEAD_STATUS_META[lead.status].label}
                        </Badge>
                      )}
                    </td>
                    <td className="muted">{lead.assignedMember?.fullName || "Unassigned"}</td>
                    <td className="muted">{formatDate(lead.createdAt)}</td>
                    <td>
                      {can("leads.delete") && (
                        <button
                          type="button"
                          className="btn btn-ghost btn-icon"
                          aria-label={`Delete ${lead.fullName}`}
                          onClick={() => setDeleteTarget(lead)}
                        >
                          <Trash2 size={15} color="var(--danger)" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination meta={meta} onPage={setPage} />
        </div>
      ) : (
        <div className="kanban">
          {LEAD_STATUSES.map((colStatus) => {
            const items = leads.filter((l) => l.status === colStatus);
            return (
              <div key={colStatus} className="kanban-col">
                <div className="kanban-head">
                  <span>{LEAD_STATUS_META[colStatus].label}</span>
                  <Badge tone={LEAD_STATUS_META[colStatus].tone}>{items.length}</Badge>
                </div>
                {items.map((lead) => (
                  <div key={lead.id} className="kanban-card">
                    <Link to={`/leads/${lead.id}`} style={{ fontWeight: 600, fontSize: 13.5, color: "var(--text)" }}>
                      {lead.fullName}
                    </Link>
                    <div className="muted">{lead.company || lead.requiredService}</div>
                    <div className="subtle">{lead.budgetRange || formatDate(lead.createdAt)}</div>
                    {can("leads.write") && (
                      <select
                        className="select"
                        style={{ height: 28, fontSize: 11.5 }}
                        value={lead.status}
                        onChange={(e) => void handleQuickStatus(lead.id, e.target.value as LeadStatus)}
                      >
                        {LEAD_STATUSES.map((s) => (
                          <option key={s} value={s}>Move → {LEAD_STATUS_META[s].label}</option>
                        ))}
                      </select>
                    )}
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      )}

      {createOpen && (
        <CreateLeadModal
          team={team}
          onClose={() => setCreateOpen(false)}
          onCreated={() => {
            setCreateOpen(false);
            void load();
          }}
        />
      )}

      {deleteTarget && (
        <ConfirmModal
          title="Delete Lead"
          message={`Permanently remove "${deleteTarget.fullName}" and its activity timeline? This action cannot be undone.`}
          confirmLabel="Delete Lead"
          busy={deleting}
          onCancel={() => setDeleteTarget(null)}
          onConfirm={() => void handleDelete()}
        />
      )}
    </>
  );
}

function CreateLeadModal({
  team,
  onClose,
  onCreated,
}: {
  team: ProfileSummary[];
  onClose: () => void;
  onCreated: () => void;
}) {
  const { notify } = useToast();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [company, setCompany] = useState("");
  const [division, setDivision] = useState<Division>("studio");
  const [requiredService, setRequiredService] = useState<string>(SERVICE_OPTION_DEFAULTS[0]);
  const [budgetRange, setBudgetRange] = useState<string>(BUDGET_OPTION_DEFAULTS[0]);
  const [source, setSource] = useState<LeadSource>("manual");
  const [status, setStatus] = useState<LeadStatus>("new");
  const [assignedTo, setAssignedTo] = useState("");
  const [followUpDate, setFollowUpDate] = useState("");
  const [description, setDescription] = useState("");
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await api.post("/leads", {
        fullName,
        email,
        phone,
        company,
        division,
        requiredService,
        budgetRange,
        source,
        status,
        assignedTo: assignedTo || null,
        followUpDate,
        description,
      });
      notify("Lead created.", "success");
      onCreated();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Failed to create lead.", "error");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal
      title="Add Lead Manually"
      wide
      onClose={onClose}
      footer={
        <>
          <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button type="submit" form="create-lead-form" className="btn btn-primary" disabled={busy}>
            {busy ? "Saving..." : "Save Lead"}
          </button>
        </>
      }
    >
      <form id="create-lead-form" onSubmit={handleSubmit} className="form-grid">
        <Field label="Full Name *">
          <input className="input" value={fullName} onChange={(e) => setFullName(e.target.value)} required />
        </Field>
        <Field label="Company">
          <input className="input" value={company} onChange={(e) => setCompany(e.target.value)} />
        </Field>
        <Field label="Email">
          <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </Field>
        <Field label="Phone">
          <input className="input" value={phone} onChange={(e) => setPhone(e.target.value)} />
        </Field>
        <Field label="Division">
          <select className="select" value={division} onChange={(e) => setDivision(e.target.value as Division)}>
            {DIVISIONS.map((d) => <option key={d} value={d}>{DIVISION_META[d].label}</option>)}
          </select>
        </Field>
        <Field label="Required Service *">
          <select className="select" value={requiredService} onChange={(e) => setRequiredService(e.target.value)}>
            {SERVICE_OPTION_DEFAULTS.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </Field>
        <Field label="Budget Range">
          <select className="select" value={budgetRange} onChange={(e) => setBudgetRange(e.target.value)}>
            {BUDGET_OPTION_DEFAULTS.map((b) => <option key={b} value={b}>{b}</option>)}
          </select>
        </Field>
        <Field label="Lead Source">
          <select className="select" value={source} onChange={(e) => setSource(e.target.value as LeadSource)}>
            {LEAD_SOURCES.map((s) => <option key={s} value={s}>{LEAD_SOURCE_LABELS[s]}</option>)}
          </select>
        </Field>
        <Field label="Initial Status">
          <select className="select" value={status} onChange={(e) => setStatus(e.target.value as LeadStatus)}>
            {LEAD_STATUSES.map((s) => <option key={s} value={s}>{LEAD_STATUS_META[s].label}</option>)}
          </select>
        </Field>
        <Field label="Assign Team Member">
          <select className="select" value={assignedTo} onChange={(e) => setAssignedTo(e.target.value)}>
            <option value="">Unassigned</option>
            {team.map((m) => <option key={m.id} value={m.id}>{m.fullName} ({m.roleName})</option>)}
          </select>
        </Field>
        <Field label="Follow-Up Date">
          <input className="input" type="date" value={followUpDate} onChange={(e) => setFollowUpDate(e.target.value)} />
        </Field>
        <Field label="Project Description" span2>
          <textarea className="textarea" value={description} onChange={(e) => setDescription(e.target.value)} />
        </Field>
      </form>
    </Modal>
  );
}
