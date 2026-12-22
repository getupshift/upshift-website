import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  Shield,
  Users,
  Plug,
  KeyRound,
  Activity,
  Bell,
  Palette,
  Plus,
  Edit3,
  Trash2,
  Copy,
  Check,
  Eye,
  EyeOff,
} from "lucide-react";
import { ROLE_LABELS, ROLE_DESCRIPTIONS } from "../../../../shared/permissions.ts";
import { ROLE_SLUGS, type RoleSlug } from "../../../../shared/constants.ts";
import type { ActivityLog, ProfileSummary, VideoProviderStatus } from "../../../../shared/types/index.ts";
import { api } from "../../services/api.ts";
import { useAuth } from "../../hooks/useAuth.tsx";
import { useToast } from "../../hooks/useToast.tsx";
import { Badge, ConfirmModal, Field, LoadingBlock, Modal, PageHeader } from "../../components/UI.tsx";
import { formatDateTime } from "../../utils/format.ts";

type SettingsTab = "general" | "branding" | "team" | "notifications" | "integrations" | "security";

interface IntegrationStatus {
  supabase: { configured: boolean; url: string | null };
  webhook: { secretConfigured: boolean; endpointPath: string };
  llm: { id: string; configured: boolean; label: string };
  ffmpeg: { available: boolean; version: string | null };
  videoProviders: VideoProviderStatus[];
  storage: { publicBucket: string; privateBucket: string };
}

export function SettingsPage() {
  const { user, can } = useAuth();
  const { notify } = useToast();
  const [tab, setTab] = useState<SettingsTab>(() => (can("settings.read") ? "general" : "security"));
  const [team, setTeam] = useState<ProfileSummary[]>([]);
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [integrations, setIntegrations] = useState<IntegrationStatus | null>(null);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<ProfileSummary | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ProfileSummary | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [busy, setBusy] = useState(false);

  const loadTab = useCallback(async () => {
    try {
      if (tab === "team" && can("team.read")) {
        const res = await api.get<ProfileSummary[]>("/settings/team");
        setTeam(res.data);
      } else if (tab === "integrations") {
        const res = await api.get<IntegrationStatus>("/settings/integrations");
        setIntegrations(res.data);
      } else if (tab === "security" && can("audit.read")) {
        const res = await api.get<ActivityLog[]>("/settings/audit-logs?page=1&pageSize=30");
        setLogs(res.data);
      }
    } catch (err) {
      notify(err instanceof Error ? err.message : "Failed to load settings.", "error");
    }
  }, [tab, can, notify]);

  useEffect(() => { void loadTab(); }, [loadTab]);

  const changePassword = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await api.post<{ message: string }>("/change-password", { currentPassword, newPassword });
      notify(res.data.message, "success");
      setCurrentPassword("");
      setNewPassword("");
    } catch (err) {
      notify(err instanceof Error ? err.message : "Password change failed.", "error");
    } finally {
      setBusy(false);
    }
  };

  const toggleActive = async (member: ProfileSummary) => {
    try {
      await api.patch(`/settings/team/${member.id}`, { isActive: !member.isActive });
      notify(`${member.fullName} ${member.isActive ? "deactivated" : "reactivated"}.`, "success");
      await loadTab();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Update failed.", "error");
    }
  };

  const handleDeleteMember = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.del(`/settings/team/${deleteTarget.id}`);
      notify(`Deleted ${deleteTarget.fullName}.`, "success");
      setDeleteTarget(null);
      await loadTab();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Delete failed.", "error");
    } finally {
      setDeleting(false);
    }
  };

  const tabs: Array<{ id: SettingsTab; label: string; icon: typeof Shield; visible: boolean }> = [
    { id: "general", label: "General", icon: Shield, visible: can("settings.read") },
    { id: "branding", label: "Branding", icon: Palette, visible: can("settings.read") },
    { id: "team", label: "Team & Roles", icon: Users, visible: can("team.read") },
    { id: "notifications", label: "Notifications", icon: Bell, visible: can("settings.read") },
    { id: "integrations", label: "Integrations", icon: Plug, visible: can("settings.read") },
    { id: "security", label: can("audit.read") ? "Security & Logs" : "Security", icon: KeyRound, visible: true },
  ];

  const visibleTabs = tabs.filter((t) => t.visible);

  return (
    <>
      <PageHeader title="Settings" subtitle="Manage team access, integrations, security audit logs, and agency defaults." />

      <div className="tabs" style={{ marginBottom: 18, flexWrap: "wrap" }}>
        {visibleTabs.map((t) => {
          const Icon = t.icon;
          return (
            <button key={t.id} type="button" className={`tab-btn ${tab === t.id ? "active" : ""}`} onClick={() => setTab(t.id)}>
              <Icon size={14} /> {t.label}
            </button>
          );
        })}
      </div>

      {tab === "general" && (
        <div className="card card-pad stack">
          <h2 className="card-title">General Agency Information</h2>
          <p className="muted" style={{ margin: 0 }}>
            Edit live agency details, contact emails, and social URLs inside <strong>Website CMS → General Agency Profile / Contact Information</strong>.
          </p>
          <div className="form-grid">
            <div><div className="subtle">Agency Name</div><div style={{ fontWeight: 600 }}>UPSHIFT</div></div>
            <div><div className="subtle">Tagline</div><div style={{ fontWeight: 600 }}>Move Business Forward.</div></div>
            <div><div className="subtle">Admin Architecture</div><div className="muted">Isolated light-theme SPA in <code className="mono">/admin</code></div></div>
            <div><div className="subtle">Public Site Status</div><Badge tone="green">Protected &amp; Unchanged</Badge></div>
          </div>
        </div>
      )}

      {tab === "branding" && (
        <div className="card card-pad stack">
          <h2 className="card-title">Admin Design System Tokens</h2>
          <div className="grid-auto">
            {[
              { name: "Main Background", hex: "#F8F9FB" },
              { name: "Card Surface", hex: "#FFFFFF" },
              { name: "Primary Text", hex: "#17191F" },
              { name: "Secondary Text", hex: "#737782" },
              { name: "Primary Accent", hex: "#315FEA" },
              { name: "Borders", hex: "#E8EAF0" },
              { name: "Success", hex: "#16865B" },
              { name: "Warning", hex: "#D69A35" },
            ].map((swatch) => (
              <div key={swatch.hex} className="row" style={{ padding: 10, border: "1px solid var(--border)", borderRadius: 10 }}>
                <span style={{ width: 28, height: 28, borderRadius: 7, background: swatch.hex, border: "1px solid var(--border-strong)" }} />
                <div>
                  <div style={{ fontWeight: 600, fontSize: 13 }}>{swatch.name}</div>
                  <div className="mono subtle">{swatch.hex}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "team" && (
        <div className="card" style={{ overflow: "hidden" }}>
          <div className="card-header">
            <div>
              <h2 className="card-title">Team Members &amp; Role-Based Access</h2>
              <p className="card-desc">Every permission is enforced server-side and in PostgreSQL RLS policies.</p>
            </div>
            {can("team.manage") && (
              <button type="button" className="btn btn-primary btn-sm" onClick={() => setInviteOpen(true)}>
                <Plus size={14} /> Add Member
              </button>
            )}
          </div>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Last Login</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {team.map((m) => {
                  const isSuperAdmin = user?.roleSlug === "super_admin";
                  const canManageTarget =
                    can("team.manage") &&
                    (isSuperAdmin || (m.roleSlug !== "admin" && m.roleSlug !== "super_admin"));

                  return (
                    <tr key={m.id}>
                      <td>
                        <div style={{ fontWeight: 600 }}>{m.fullName}</div>
                        {m.designation && <div className="subtle">{m.designation}</div>}
                      </td>
                      <td className="muted">{m.email}</td>
                      <td><Badge tone={m.roleSlug === "super_admin" ? "purple" : "blue"}>{m.roleName}</Badge></td>
                      <td><Badge tone={m.isActive ? "green" : "red"}>{m.isActive ? "Active" : "Inactive"}</Badge></td>
                      <td className="muted">{formatDateTime(m.lastLoginAt)}</td>
                      <td style={{ textAlign: "right" }}>
                        {canManageTarget && (
                          <div className="row" style={{ justifyContent: "flex-end", gap: 6 }}>
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              onClick={() => setEditingMember(m)}
                            >
                              <Edit3 size={13} /> Edit
                            </button>
                            {m.id !== user?.id && (
                              <button type="button" className="btn btn-secondary btn-sm" onClick={() => void toggleActive(m)}>
                                {m.isActive ? "Deactivate" : "Reactivate"}
                              </button>
                            )}
                            {isSuperAdmin && m.id !== user?.id && (
                              <button
                                type="button"
                                className="btn btn-ghost btn-icon"
                                aria-label={`Delete ${m.fullName}`}
                                title="Delete user"
                                onClick={() => setDeleteTarget(m)}
                              >
                                <Trash2 size={14} color="var(--danger)" />
                              </button>
                            )}
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === "notifications" && (
        <div className="card card-pad stack">
          <h2 className="card-title">Notification Triggers</h2>
          <p className="muted" style={{ margin: 0 }}>
            New website leads and AI video generation failures automatically dispatch in-app notifications to active Super Admins and Admins.
            Customize default flags in <strong>Website CMS → Notification Defaults</strong>.
          </p>
        </div>
      )}

      {tab === "integrations" && (
        <div className="card card-pad stack">
          <h2 className="card-title">Live Integration Status</h2>
          {!integrations ? (
            <LoadingBlock rows={4} />
          ) : (
            <div className="grid-2">
              <div className="card card-pad stack-sm">
                <div className="row-between"><strong>Supabase PostgreSQL</strong><Badge tone={integrations.supabase.configured ? "green" : "amber"}>{integrations.supabase.configured ? "Connected" : "Unset"}</Badge></div>
                <div className="subtle">{integrations.supabase.url ?? "Set SUPABASE_URL in backend/.env"}</div>
              </div>
              <div className="card card-pad stack-sm">
                <div className="row-between"><strong>Public Contact Webhook</strong><Badge tone={integrations.webhook.secretConfigured ? "green" : "amber"}>{integrations.webhook.secretConfigured ? "Configured" : "Secret Missing"}</Badge></div>
                <div className="mono subtle">POST {integrations.webhook.endpointPath}</div>
              </div>
              <div className="card card-pad stack-sm">
                <div className="row-between"><strong>AI Scriptwriter (Free Tier)</strong><Badge tone={integrations.llm.configured ? "green" : "neutral"}>{integrations.llm.configured ? "Ready" : "Manual Mode"}</Badge></div>
                <div className="subtle">{integrations.llm.label}</div>
              </div>
              <div className="card card-pad stack-sm">
                <div className="row-between"><strong>FFmpeg Video Assembler</strong><Badge tone={integrations.ffmpeg.available ? "green" : "amber"}>{integrations.ffmpeg.available ? "Installed" : "Missing"}</Badge></div>
                <div className="subtle">{integrations.ffmpeg.version ?? "Install free via `winget install Gyan.FFmpeg`"}</div>
              </div>
            </div>
          )}
        </div>
      )}

      {tab === "security" && (
        <div className="stack">
          <div className="card card-pad stack">
            <h2 className="card-title">Change Your Password</h2>
            <form onSubmit={changePassword} className="form-grid">
              <Field label="Current Password"><input className="input" type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} required /></Field>
              <Field label="New Password" hint="Min 10 chars, upper, lower & digit."><input className="input" type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required /></Field>
              <div className="span-2">
                <button type="submit" className="btn btn-primary" disabled={busy}>{busy ? "Updating..." : "Update Password"}</button>
              </div>
            </form>
          </div>

          {can("audit.read") && (
            <div className="card" style={{ overflow: "hidden" }}>
              <div className="card-header">
                <h2 className="card-title row" style={{ gap: 7 }}><Activity size={16} /> Audit Log (Append-Only)</h2>
              </div>
              <div className="table-wrap">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Time</th>
                      <th>Actor</th>
                      <th>Action</th>
                      <th>Summary</th>
                    </tr>
                  </thead>
                  <tbody>
                    {logs.length === 0 ? (
                      <tr><td colSpan={4} className="muted" style={{ textAlign: "center", padding: 24 }}>No audit logs recorded yet.</td></tr>
                    ) : logs.map((l) => (
                      <tr key={l.id}>
                        <td className="muted">{formatDateTime(l.createdAt)}</td>
                        <td>{l.actorName || "System"}</td>
                        <td className="mono">{l.action}</td>
                        <td>{l.summary}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {inviteOpen && (
        <InviteMemberModal
          onClose={() => setInviteOpen(false)}
          onInvited={() => { setInviteOpen(false); void loadTab(); }}
        />
      )}

      {editingMember && (
        <EditMemberModal
          member={editingMember}
          onClose={() => setEditingMember(null)}
          onSaved={() => { setEditingMember(null); void loadTab(); }}
        />
      )}

      {deleteTarget && (
        <ConfirmModal
          title="Delete Team Member"
          message={`Permanently delete "${deleteTarget.fullName}" (${deleteTarget.email})? They will lose access immediately. Existing leads, projects, and audit history remain preserved.`}
          confirmLabel="Delete User"
          busy={deleting}
          onCancel={() => setDeleteTarget(null)}
          onConfirm={() => void handleDeleteMember()}
        />
      )}
    </>
  );
}

function EditMemberModal({
  member,
  onClose,
  onSaved,
}: {
  member: ProfileSummary;
  onClose: () => void;
  onSaved: () => void;
}) {
  const { user, refresh } = useAuth();
  const { notify } = useToast();
  const [fullName, setFullName] = useState(member.fullName);
  const [designation, setDesignation] = useState(member.designation ?? "");
  const [roleSlug, setRoleSlug] = useState<RoleSlug>(member.roleSlug);
  const [busy, setBusy] = useState(false);

  const isSelf = member.id === user?.id;
  const allowedRoles = ROLE_SLUGS.filter((r) => user?.roleSlug === "super_admin" || r !== "super_admin");

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const payload: Record<string, unknown> = {
        fullName: fullName.trim(),
        designation: designation.trim() || null,
      };
      if (!isSelf) payload.roleSlug = roleSlug;
      await api.patch(`/settings/team/${member.id}`, payload);
      notify(`Updated ${fullName.trim()}.`, "success");
      if (isSelf) await refresh();
      onSaved();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Update failed.", "error");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal
      title={`Edit ${member.fullName}`}
      onClose={onClose}
      footer={
        <>
          <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button type="submit" form="edit-member-form" className="btn btn-primary" disabled={busy}>
            {busy ? "Saving..." : "Save Changes"}
          </button>
        </>
      }
    >
      <form id="edit-member-form" onSubmit={handleSubmit} className="stack">
        <Field label="Email Address">
          <input className="input" value={member.email} disabled />
        </Field>
        <Field label="Full Name *">
          <input className="input" value={fullName} onChange={(e) => setFullName(e.target.value)} required />
        </Field>
        <Field label="Designation">
          <input className="input" value={designation} onChange={(e) => setDesignation(e.target.value)} placeholder="e.g. Project Manager" />
        </Field>
        <Field
          label="Role"
          hint={isSelf ? "You cannot change your own role." : ROLE_DESCRIPTIONS[roleSlug]}
        >
          <select
            className="select"
            value={roleSlug}
            disabled={isSelf}
            onChange={(e) => setRoleSlug(e.target.value as RoleSlug)}
          >
            {allowedRoles.map((r) => (
              <option key={r} value={r}>{ROLE_LABELS[r]}</option>
            ))}
          </select>
        </Field>
      </form>
    </Modal>
  );
}

function InviteMemberModal({ onClose, onInvited }: { onClose: () => void; onInvited: () => void }) {
  const { user } = useAuth();
  const { notify } = useToast();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [designation, setDesignation] = useState("");
  const [roleSlug, setRoleSlug] = useState<RoleSlug>("editor");
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(true);
  const [copiedField, setCopiedField] = useState<"email" | "password" | "both" | null>(null);
  const [createdCreds, setCreatedCreds] = useState<{
    member: ProfileSummary;
    temporaryPassword: string;
  } | null>(null);

  const allowedRoles = ROLE_SLUGS.filter((r) => user?.roleSlug === "super_admin" || r !== "super_admin");

  const copyText = async (value: string, field: "email" | "password" | "both") => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(field);
      notify("Copied to clipboard.", "success");
      window.setTimeout(() => setCopiedField(null), 1800);
    } catch {
      notify("Could not access clipboard — copy manually.", "error");
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await api.post<{ member: ProfileSummary; temporaryPassword: string }>(
        "/settings/team/create",
        { fullName, email, designation, roleSlug }
      );
      setCreatedCreds(res.data);
      notify(`Created account for ${res.data.member.fullName}.`, "success");
    } catch (err) {
      notify(err instanceof Error ? err.message : "Could not create user.", "error");
    } finally {
      setBusy(false);
    }
  };

  const finish = () => {
    setCreatedCreds(null);
    onInvited();
  };

  if (createdCreds) {
    const both = `Email: ${createdCreds.member.email}\nPassword: ${createdCreds.temporaryPassword}`;
    return (
      <Modal
        title="Team Member Created"
        onClose={finish}
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => void copyText(both, "both")}>
              {copiedField === "both" ? <Check size={14} /> : <Copy size={14} />} Copy Both
            </button>
            <button type="button" className="btn btn-primary" onClick={finish}>
              Done
            </button>
          </>
        }
      >
        <div className="stack">
          <div className="banner banner-warning" style={{ marginBottom: 0 }}>
            <strong>Save or share these credentials now.</strong> For security, this generated password is shown only once and is not stored in plain text.
          </div>

          <div className="stack-sm">
            <div className="subtle">Member</div>
            <div style={{ fontWeight: 600 }}>
              {createdCreds.member.fullName}{" "}
              <Badge tone="blue">{createdCreds.member.roleName}</Badge>
            </div>
          </div>

          <Field label="Email (Login ID)">
            <div className="row">
              <input className="input mono" value={createdCreds.member.email} readOnly />
              <button
                type="button"
                className="btn btn-secondary btn-icon"
                onClick={() => void copyText(createdCreds.member.email, "email")}
                aria-label="Copy email"
              >
                {copiedField === "email" ? <Check size={15} color="var(--success)" /> : <Copy size={15} />}
              </button>
            </div>
          </Field>

          <Field
            label="Generated Password"
            hint="After signing in, the user can keep this password or change it under Settings → Security."
          >
            <div className="row">
              <input
                className="input mono"
                type={showPassword ? "text" : "password"}
                value={createdCreds.temporaryPassword}
                readOnly
              />
              <button
                type="button"
                className="btn btn-secondary btn-icon"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-icon"
                onClick={() => void copyText(createdCreds.temporaryPassword, "password")}
                aria-label="Copy password"
              >
                {copiedField === "password" ? <Check size={15} color="var(--success)" /> : <Copy size={15} />}
              </button>
            </div>
          </Field>
        </div>
      </Modal>
    );
  }

  return (
    <Modal
      title="Add Team Member"
      onClose={onClose}
      footer={
        <>
          <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button type="submit" form="inv-form" className="btn btn-primary" disabled={busy}>
            {busy ? "Creating..." : "Create User & Generate Password"}
          </button>
        </>
      }
    >
      <form id="inv-form" onSubmit={handleSubmit} className="stack">
        <div className="banner banner-info" style={{ marginBottom: 0 }}>
          A secure password will be generated immediately and shown once — no confirmation email required.
        </div>
        <Field label="Full Name *"><input className="input" value={fullName} onChange={(e) => setFullName(e.target.value)} required /></Field>
        <Field label="Email Address (Gmail / Work Email) *"><input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></Field>
        <Field label="Designation"><input className="input" value={designation} onChange={(e) => setDesignation(e.target.value)} placeholder="e.g. Project Manager" /></Field>
        <Field label="Role" hint={ROLE_DESCRIPTIONS[roleSlug]}>
          <select className="select" value={roleSlug} onChange={(e) => setRoleSlug(e.target.value as RoleSlug)}>
            {allowedRoles.map((r) => <option key={r} value={r}>{ROLE_LABELS[r]}</option>)}
          </select>
        </Field>
      </form>
    </Modal>
  );
}
