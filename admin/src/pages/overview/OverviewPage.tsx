import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Users,
  Sparkles,
  FolderKanban,
  CheckCircle2,
  MessageSquareQuote,
  Briefcase,
  Clapperboard,
  CalendarClock,
  ArrowRight,
  AlertTriangle,
} from "lucide-react";
import { LEAD_STATUS_META, PROJECT_STATUS_META } from "../../../../shared/constants.ts";
import type { DashboardAnalytics } from "../../../../shared/types/index.ts";
import { api } from "../../services/api.ts";
import { Badge, LoadingBlock, PageHeader } from "../../components/UI.tsx";
import { BarLineChart, DualBarChart, HorizontalDistribution } from "../../components/Charts.tsx";
import { formatDate, formatRelativeTime } from "../../utils/format.ts";

export function OverviewPage() {
  const [data, setData] = useState<DashboardAnalytics | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void api
      .get<DashboardAnalytics>("/dashboard")
      .then((res) => setData(res.data))
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load dashboard."));
  }, []);

  if (error) {
    return (
      <>
        <PageHeader title="Overview" subtitle="Business intelligence computed directly from live database records." />
        <div className="banner banner-danger">{error}</div>
      </>
    );
  }

  if (!data) {
    return (
      <>
        <PageHeader title="Overview" subtitle="Business intelligence computed directly from live database records." />
        <div className="card"><LoadingBlock rows={6} /></div>
      </>
    );
  }

  const { kpis, charts } = data;

  return (
    <>
      <PageHeader
        title="Overview"
        subtitle="Real-time metrics calculated from your PostgreSQL database."
        actions={
          <Link to="/leads" className="btn btn-primary">
            Manage Leads <ArrowRight size={15} />
          </Link>
        }
      />

      {data.hasDemoRecords && (
        <div className="banner banner-warning">
          <AlertTriangle size={16} style={{ flexShrink: 0, marginTop: 2 }} />
          <span>
            <strong>Demo records detected.</strong> Rows marked <code className="mono">is_demo = true</code> are
            included in development previews. Remove demo seed records before going live.
          </span>
        </div>
      )}

      <div className="grid-kpi">
        <div className="card kpi-card">
          <div className="kpi-top">
            <span>Total Leads</span>
            <span className="kpi-icon blue"><Users size={16} /></span>
          </div>
          <div className="kpi-value">{kpis.totalLeads}</div>
          <div className="kpi-meta">{kpis.newLeads} new awaiting contact</div>
        </div>

        <div className="card kpi-card">
          <div className="kpi-top">
            <span>Lead Conversion</span>
            <span className="kpi-icon green"><Sparkles size={16} /></span>
          </div>
          <div className="kpi-value">{kpis.conversionRatePct}%</div>
          <div className="kpi-meta">{kpis.convertedLeads} converted · {kpis.qualifiedLeads} qualified</div>
        </div>

        <div className="card kpi-card">
          <div className="kpi-top">
            <span>Studio Leads</span>
            <span className="kpi-icon"><Briefcase size={16} /></span>
          </div>
          <div className="kpi-value">{kpis.studioLeads}</div>
          <div className="kpi-meta">UPSHIFT Studio enquiries</div>
        </div>

        <div className="card kpi-card">
          <div className="kpi-top">
            <span>Automate Leads</span>
            <span className="kpi-icon blue"><Users size={16} /></span>
          </div>
          <div className="kpi-value">{kpis.automateLeads}</div>
          <div className="kpi-meta">UPSHIFT Automate enquiries</div>
        </div>

        <div className="card kpi-card">
          <div className="kpi-top">
            <span>AI Leads</span>
            <span className="kpi-icon green"><Sparkles size={16} /></span>
          </div>
          <div className="kpi-value">{kpis.aiLeads}</div>
          <div className="kpi-meta">UPSHIFT AI enquiries</div>
        </div>

        <div className="card kpi-card">
          <div className="kpi-top">
            <span>Active Projects</span>
            <span className="kpi-icon blue"><FolderKanban size={16} /></span>
          </div>
          <div className="kpi-value">{kpis.activeProjects}</div>
          <div className="kpi-meta">{kpis.completedProjects} completed total</div>
        </div>

        <div className="card kpi-card">
          <div className="kpi-top">
            <span>Published Services</span>
            <span className="kpi-icon"><Briefcase size={16} /></span>
          </div>
          <div className="kpi-value">{kpis.publishedServices}</div>
          <div className="kpi-meta">{kpis.totalServices} total configured</div>
        </div>

        <div className="card kpi-card">
          <div className="kpi-top">
            <span>Testimonials</span>
            <span className="kpi-icon green"><MessageSquareQuote size={16} /></span>
          </div>
          <div className="kpi-value">{kpis.totalTestimonials}</div>
          <div className="kpi-meta">{kpis.publishedTestimonials} published</div>
        </div>

        <div className="card kpi-card">
          <div className="kpi-top">
            <span>AI Video Studio</span>
            <span className="kpi-icon amber"><Clapperboard size={16} /></span>
          </div>
          <div className="kpi-value">{kpis.videoProjectsTotal}</div>
          <div className="kpi-meta">{kpis.videoExportsCompleted} exported ads</div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid-2" style={{ marginBottom: 16 }}>
        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Leads Over Time</h2>
              <p className="card-desc">Last 6 months of incoming enquiries</p>
            </div>
          </div>
          <BarLineChart data={charts.leadsOverTime} />
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Monthly Project Activity</h2>
              <p className="card-desc">Projects created vs. completed</p>
            </div>
          </div>
          <DualBarChart data={charts.monthlyProjectActivity} />
        </div>
      </div>

      <div className="grid-2" style={{ marginBottom: 16 }}>
        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Leads by Division</h2>
              <p className="card-desc">Studio, Automate, AI, and general parent enquiries</p>
            </div>
          </div>
          <HorizontalDistribution
            items={(charts.leadsByDivision ?? []).map((d) => ({
              label: d.label,
              count: d.count,
              color:
                d.division === "ai"
                  ? "#16865B"
                  : d.division === "automate"
                    ? "#315FEA"
                    : d.division === "studio"
                      ? "#17191F"
                      : "#737782",
            }))}
            emptyText="No leads recorded yet. Enquiries from /, /studio, /automate, and /ai appear here."
          />
        </div>

        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Lead Pipeline Breakdown</h2>
          </div>
          <HorizontalDistribution
            items={charts.leadFunnel.map((f) => ({
              label: f.label,
              count: f.count,
              color: f.status === "converted" ? "#16865B" : f.status === "lost" ? "#C93B3B" : "#315FEA",
            }))}
            emptyText="No leads yet. Incoming enquiries will populate your conversion funnel."
          />
        </div>
      </div>

      <div className="grid-2" style={{ marginBottom: 16 }}>
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Project Status Distribution</h2>
          </div>
          <HorizontalDistribution
            items={charts.projectStatusDistribution.map((s) => ({
              label: s.label,
              count: s.count,
              color: s.status === "completed" ? "#16865B" : s.status === "on_hold" ? "#D69A35" : "#315FEA",
            }))}
            emptyText="No projects created yet."
          />
        </div>
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Division Snapshot</h2>
          </div>
          <div className="stack" style={{ padding: 18, gap: 10 }}>
            <div className="row-between"><span className="muted">UPSHIFT Studio</span><strong>{kpis.studioLeads}</strong></div>
            <div className="row-between"><span className="muted">UPSHIFT Automate</span><strong>{kpis.automateLeads}</strong></div>
            <div className="row-between"><span className="muted">UPSHIFT AI</span><strong>{kpis.aiLeads}</strong></div>
            <div className="row-between"><span className="muted">Parent / General</span><strong>{kpis.parentLeads}</strong></div>
            <hr className="divider" style={{ margin: "4px 0" }} />
            <div className="row-between"><span className="muted">Qualified / Closed</span><strong>{kpis.qualifiedLeads} / {kpis.closedLeads}</strong></div>
          </div>
        </div>
      </div>

      {/* Lists */}
      <div className="grid-2" style={{ marginBottom: 16 }}>
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Recent Enquiries</h2>
            <Link to="/leads" className="btn btn-ghost btn-sm">View all</Link>
          </div>
          {data.recentLeads.length === 0 ? (
            <div className="muted" style={{ padding: 28, textAlign: "center" }}>
              No enquiries received yet.
            </div>
          ) : (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Lead</th>
                    <th>Service</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {data.recentLeads.map((lead) => (
                    <tr key={lead.id}>
                      <td>
                        <Link to={`/leads/${lead.id}`} style={{ fontWeight: 500, color: "var(--primary)" }}>
                          {lead.fullName}
                        </Link>
                        <div className="subtle">{lead.company || lead.email || lead.phone || "—"}</div>
                      </td>
                      <td className="muted">{lead.requiredService}</td>
                      <td>
                        <Badge tone={LEAD_STATUS_META[lead.status].tone}>
                          {LEAD_STATUS_META[lead.status].label}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="card">
          <div className="card-header">
            <h2 className="card-title row" style={{ gap: 7 }}>
              <CalendarClock size={16} /> Upcoming Deadlines
            </h2>
            <Link to="/projects" className="btn btn-ghost btn-sm">View projects</Link>
          </div>
          {data.upcomingDeadlines.length === 0 ? (
            <div className="muted" style={{ padding: 28, textAlign: "center" }}>
              No upcoming project deadlines scheduled.
            </div>
          ) : (
            <div className="stack" style={{ padding: 16, gap: 10 }}>
              {data.upcomingDeadlines.map((p) => (
                <Link
                  key={p.id}
                  to={`/projects/${p.id}`}
                  className="row-between"
                  style={{ padding: "10px 12px", border: "1px solid var(--border)", borderRadius: 10 }}
                >
                  <div style={{ minWidth: 0 }}>
                    <div className="truncate" style={{ fontWeight: 500, fontSize: 13 }}>{p.name}</div>
                    <div className="subtle">{p.clientName} · Due {formatDate(p.deadline)}</div>
                  </div>
                  <Badge tone={PROJECT_STATUS_META[p.status].tone}>
                    {PROJECT_STATUS_META[p.status].label}
                  </Badge>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Recent Administrative Activity</h2>
          </div>
          {data.recentActivities.length === 0 ? (
            <div className="muted" style={{ padding: 28, textAlign: "center" }}>
              Activity log will populate as your team works.
            </div>
          ) : (
            <div className="timeline" style={{ padding: 18 }}>
              {data.recentActivities.map((act) => (
                <div key={act.id} className="timeline-item">
                  <span className="timeline-dot" />
                  <div>
                    <div style={{ fontSize: 13 }}>{act.summary}</div>
                    <div className="subtle">
                      {act.actorName || "System"} · {formatRelativeTime(act.createdAt)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card">
          <div className="card-header">
            <h2 className="card-title">AI Video Studio Activity</h2>
            <Link to="/video-studio" className="btn btn-ghost btn-sm">Open Studio</Link>
          </div>
          {data.recentVideoProjects.length === 0 ? (
            <div className="muted" style={{ padding: 28, textAlign: "center" }}>
              No video ad projects created yet.
            </div>
          ) : (
            <div className="stack" style={{ padding: 16, gap: 10 }}>
              {data.recentVideoProjects.map((vp) => (
                <Link
                  key={vp.id}
                  to={`/video-studio/${vp.id}`}
                  className="row-between"
                  style={{ padding: "10px 12px", border: "1px solid var(--border)", borderRadius: 10 }}
                >
                  <div>
                    <div style={{ fontWeight: 500, fontSize: 13 }}>{vp.title}</div>
                    <div className="subtle">{vp.brandName} · {vp.aspectRatio} · {vp.visualStyle}</div>
                  </div>
                  <Badge tone={vp.exportStatus === "exported" ? "green" : vp.generationStatus === "failed" ? "red" : "neutral"}>
                    {vp.exportStatus === "exported" ? (
                      <><CheckCircle2 size={11} /> Exported</>
                    ) : vp.generationStatus}
                  </Badge>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
