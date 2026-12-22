import { useCallback, useEffect, useState } from "react";
import { Eye, Save, Send } from "lucide-react";
import type { CmsSectionKey } from "../../../../shared/constants.ts";
import type { WebsiteContentRecord } from "../../../../shared/types/index.ts";
import { api } from "../../services/api.ts";
import { useAuth } from "../../hooks/useAuth.tsx";
import { useToast } from "../../hooks/useToast.tsx";
import { Badge, Field, LoadingBlock, Modal, PageHeader } from "../../components/UI.tsx";
import { formatDateTime } from "../../utils/format.ts";

const SECTION_LABELS: Record<CmsSectionKey, { title: string; desc: string }> = {
  homepage_hero: { title: "Homepage Hero", desc: "Headline, supporting copy, and primary/secondary CTAs." },
  about_section: { title: "About Section", desc: "Brand narrative and agency mission copy." },
  faqs: { title: "FAQs", desc: "Question & answer JSON list." },
  footer: { title: "Footer Content", desc: "Tagline and copyright note." },
  contact_info: { title: "Contact Information", desc: "Email, phone, location, and response SLA." },
  social_links: { title: "Social Media Links", desc: "LinkedIn, Instagram, X, and GitHub URLs." },
  agency_settings: { title: "General Agency Profile", desc: "Brand name, tagline, and public URL." },
  branding_settings: { title: "Branding Preferences", desc: "Accent color, font choice, and logo asset ID." },
  notification_settings: { title: "Notification Defaults", desc: "Alert preferences for leads, deadlines, and video errors." },
};

export function CmsPage() {
  const { can } = useAuth();
  const { notify } = useToast();
  const [sections, setSections] = useState<WebsiteContentRecord[]>([]);
  const [selectedKey, setSelectedKey] = useState<CmsSectionKey>("homepage_hero");
  const [jsonText, setJsonText] = useState("{}");
  const [loading, setLoading] = useState(true);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get<WebsiteContentRecord[]>("/content/cms");
      setSections(res.data);
      const current = res.data.find((s) => s.sectionKey === selectedKey) ?? res.data[0];
      if (current) {
        setSelectedKey(current.sectionKey);
        setJsonText(JSON.stringify(current.draftContent, null, 2));
      }
    } catch (err) {
      notify(err instanceof Error ? err.message : "Failed to load CMS.", "error");
    } finally {
      setLoading(false);
    }
  }, [notify, selectedKey]);

  useEffect(() => { void load(); }, [load]);

  const current = sections.find((s) => s.sectionKey === selectedKey);

  const selectSection = (sec: WebsiteContentRecord) => {
    setSelectedKey(sec.sectionKey);
    setJsonText(JSON.stringify(sec.draftContent, null, 2));
  };

  const saveDraft = async () => {
    let parsed: Record<string, unknown>;
    try {
      parsed = JSON.parse(jsonText) as Record<string, unknown>;
    } catch {
      notify("Fix JSON syntax before saving draft.", "error");
      return;
    }
    setBusy(true);
    try {
      await api.put(`/content/cms/${selectedKey}`, { draftContent: parsed });
      notify("Draft saved.", "success");
      await load();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Save failed.", "error");
    } finally {
      setBusy(false);
    }
  };

  const publish = async () => {
    setBusy(true);
    try {
      await api.post(`/content/cms/${selectedKey}/publish`);
      notify(`Published ${SECTION_LABELS[selectedKey].title}.`, "success");
      await load();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Publish failed.", "error");
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <div className="card"><LoadingBlock rows={6} /></div>;

  return (
    <>
      <PageHeader
        title="Website CMS"
        subtitle="Draft, preview, and publish structured site content safely. Your existing public site stays untouched until connected."
      />

      <div className="banner banner-info">
        Published CMS entries are exposed through the read-only <code className="mono">public_website_content</code> PostgreSQL view.
        Drafts are never exposed to anonymous visitors.
      </div>

      <div className="grid-2" style={{ gridTemplateColumns: "300px minmax(0, 1fr)", alignItems: "start" }}>
        <div className="card" style={{ padding: 8 }}>
          <div className="stack-sm" style={{ gap: 2 }}>
            {sections.map((s) => (
              <button
                key={s.sectionKey}
                type="button"
                onClick={() => selectSection(s)}
                className={`nav-link ${selectedKey === s.sectionKey ? "active" : ""}`}
                style={{ width: "100%", border: "none", background: selectedKey === s.sectionKey ? "var(--primary-soft)" : "transparent", justifyContent: "space-between", cursor: "pointer" }}
              >
                <span style={{ fontSize: 13 }}>{SECTION_LABELS[s.sectionKey]?.title ?? s.sectionKey}</span>
                <Badge tone={s.status === "published" ? "green" : "neutral"}>{s.status}</Badge>
              </button>
            ))}
          </div>
        </div>

        <div className="card card-pad stack">
          <div className="row-between">
            <div>
              <h2 className="card-title">{SECTION_LABELS[selectedKey]?.title}</h2>
              <p className="card-desc">{SECTION_LABELS[selectedKey]?.desc}</p>
            </div>
            {current && (
              <Badge tone={current.status === "published" ? "green" : "neutral"}>
                {current.status} {current.publishedAt ? `· ${formatDateTime(current.publishedAt)}` : ""}
              </Badge>
            )}
          </div>

          <Field label="Draft Content (Structured JSON)" hint="Edit fields carefully, preview, save draft, then publish when approved.">
            <textarea
              className="textarea mono"
              style={{ minHeight: 290, fontSize: 12.5 }}
              value={jsonText}
              onChange={(e) => setJsonText(e.target.value)}
            />
          </Field>

          <div className="row" style={{ justifyContent: "flex-end", flexWrap: "wrap" }}>
            <button type="button" className="btn btn-secondary" onClick={() => setPreviewOpen(true)}>
              <Eye size={15} /> Preview Draft
            </button>
            {can("cms.write") && (
              <button type="button" className="btn btn-secondary" disabled={busy} onClick={() => void saveDraft()}>
                <Save size={15} /> Save Draft
              </button>
            )}
            {can("cms.publish") && (
              <button type="button" className="btn btn-primary" disabled={busy} onClick={() => void publish()}>
                <Send size={15} /> Publish Live
              </button>
            )}
          </div>
        </div>
      </div>

      {previewOpen && (
        <Modal title={`Preview — ${SECTION_LABELS[selectedKey]?.title}`} onClose={() => setPreviewOpen(false)}>
          <pre className="mono" style={{ background: "var(--bg)", padding: 14, borderRadius: 10, overflow: "auto", fontSize: 12, margin: 0 }}>
            {jsonText}
          </pre>
        </Modal>
      )}
    </>
  );
}
