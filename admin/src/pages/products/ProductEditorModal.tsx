import { useRef, useState, type FormEvent } from "react";
import { ArrowDown, ArrowUp, Image as ImageIcon, Plus, Trash2, Upload, X } from "lucide-react";
import {
  DIVISIONS,
  DIVISION_META,
  PRODUCT_CATEGORIES,
  PRODUCT_CTA_MODES,
  PRODUCT_MOCKUP_VARIANTS,
  PRODUCT_PRICING_MODES,
  PRODUCT_PRICING_MODE_LABELS,
  PRODUCT_STATUSES,
  PRODUCT_STATUS_META,
  type Division,
  type ProductCtaMode,
  type ProductMockupVariant,
  type ProductPricingMode,
  type ProductStatus,
} from "../../../../shared/constants.ts";
import type {
  MediaAsset,
  ProductFaq,
  ProductFeature,
  ProductPricingTier,
  ProductRecord,
  ProductScreenshot,
  ProductStep,
} from "../../../../shared/types/index.ts";
import { api } from "../../services/api.ts";
import { useAuth } from "../../hooks/useAuth.tsx";
import { useToast } from "../../hooks/useToast.tsx";
import { Field, Modal } from "../../components/UI.tsx";
import { slugifyInput } from "../../utils/format.ts";

type EditorTab = "basics" | "story" | "media" | "pricing";

export function ProductEditorModal({
  initial,
  onClose,
  onSaved,
}: {
  initial: ProductRecord | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const { can } = useAuth();
  const { notify } = useToast();
  const canPublish = can("products.publish");
  const coverFileRef = useRef<HTMLInputElement | null>(null);
  const shotFileRef = useRef<HTMLInputElement | null>(null);

  const [tab, setTab] = useState<EditorTab>("basics");
  const [busy, setBusy] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [uploadingShot, setUploadingShot] = useState(false);

  // Basics
  const [name, setName] = useState(initial?.name ?? "");
  const [slug, setSlug] = useState(initial?.slug ?? "");
  const [tagline, setTagline] = useState(initial?.tagline ?? "");
  const [shortDescription, setShortDescription] = useState(initial?.shortDescription ?? "");
  const [overview, setOverview] = useState(initial?.overview ?? "");
  const [category, setCategory] = useState(initial?.category ?? PRODUCT_CATEGORIES[0]);
  const [division, setDivision] = useState<Division>(initial?.division ?? "ai");
  const [productStatus, setProductStatus] = useState<ProductStatus>(
    initial?.productStatus ?? "coming_soon"
  );
  const [isPublished, setIsPublished] = useState(initial?.isPublished ?? canPublish);
  const [isFeatured, setIsFeatured] = useState(initial?.isFeatured ?? false);
  const [sortOrder, setSortOrder] = useState(initial?.sortOrder ?? 10);
  const [mockupVariant, setMockupVariant] = useState<ProductMockupVariant>(
    initial?.mockupVariant ?? "generic"
  );

  // Storytelling
  const [problemStatement, setProblemStatement] = useState(initial?.problemStatement ?? "");
  const [solutionStatement, setSolutionStatement] = useState(initial?.solutionStatement ?? "");
  const [features, setFeatures] = useState<ProductFeature[]>(initial?.features ?? []);
  const [howItWorks, setHowItWorks] = useState<ProductStep[]>(initial?.howItWorks ?? []);
  const [faqs, setFaqs] = useState<ProductFaq[]>(initial?.faqs ?? []);

  // Media & Demo
  const [coverImageId, setCoverImageId] = useState<string | null>(initial?.coverImageId ?? null);
  const [coverImageUrl, setCoverImageUrl] = useState<string | null>(initial?.coverImageUrl ?? null);
  const [screenshots, setScreenshots] = useState<ProductScreenshot[]>(initial?.screenshots ?? []);
  const [demoVideoUrl, setDemoVideoUrl] = useState(initial?.demoVideoUrl ?? "");
  const [demoUrl, setDemoUrl] = useState(initial?.demoUrl ?? "");

  // Pricing, CTAs & SEO
  const [pricingMode, setPricingMode] = useState<ProductPricingMode>(
    initial?.pricingMode ?? "custom_quote"
  );
  const [pricingLabel, setPricingLabel] = useState(initial?.pricingLabel ?? "");
  const [pricingNote, setPricingNote] = useState(initial?.pricingNote ?? "");
  const [pricingTiers, setPricingTiers] = useState<ProductPricingTier[]>(initial?.pricingTiers ?? []);
  const [ctaMode, setCtaMode] = useState<ProductCtaMode>(initial?.ctaMode ?? "demo_and_waitlist");
  const [primaryCtaLabel, setPrimaryCtaLabel] = useState(
    initial?.primaryCtaLabel ?? "Request a Demo"
  );
  const [primaryCtaHref, setPrimaryCtaHref] = useState(initial?.primaryCtaHref ?? "");
  const [secondaryCtaLabel, setSecondaryCtaLabel] = useState(
    initial?.secondaryCtaLabel ?? "Customize for yourself"
  );
  const [secondaryCtaHref, setSecondaryCtaHref] = useState(initial?.secondaryCtaHref ?? "");
  const [seoTitle, setSeoTitle] = useState(initial?.seoTitle ?? "");
  const [seoDescription, setSeoDescription] = useState(initial?.seoDescription ?? "");

  const uploadPublicImage = async (file: File, label: string): Promise<MediaAsset> => {
    const fd = new FormData();
    fd.append("file", file);
    fd.append("assetType", "image");
    fd.append("folder", "products");
    fd.append("isPublic", "true");
    fd.append("title", label || file.name);
    const res = await api.post<MediaAsset>("/media/upload", fd);
    return res.data;
  };

  const handleCoverUpload = async (file: File) => {
    setUploadingCover(true);
    try {
      const asset = await uploadPublicImage(file, `${name || "Product"} cover`);
      setCoverImageId(asset.id);
      setCoverImageUrl(asset.publicUrl || asset.signedUrl || null);
      notify("Cover image uploaded.", "success");
    } catch (err) {
      notify(err instanceof Error ? err.message : "Cover upload failed.", "error");
    } finally {
      setUploadingCover(false);
      if (coverFileRef.current) coverFileRef.current.value = "";
    }
  };

  const handleScreenshotUpload = async (file: File) => {
    setUploadingShot(true);
    try {
      const asset = await uploadPublicImage(file, `${name || "Product"} screenshot`);
      const url = asset.publicUrl || asset.signedUrl || "";
      if (!url) throw new Error("Uploaded screenshot is missing a public URL.");
      setScreenshots((prev) => [
        ...prev,
        {
          id: `shot-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          mediaAssetId: asset.id,
          url,
          title: file.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " "),
          caption: "",
          alt: `${name || "UPSHIFT product"} interface screenshot`,
        },
      ]);
      notify("Screenshot uploaded.", "success");
    } catch (err) {
      notify(err instanceof Error ? err.message : "Screenshot upload failed.", "error");
    } finally {
      setUploadingShot(false);
      if (shotFileRef.current) shotFileRef.current.value = "";
    }
  };

  const moveShot = (index: number, delta: -1 | 1) => {
    setScreenshots((prev) => {
      const next = [...prev];
      const target = index + delta;
      if (target < 0 || target >= next.length) return prev;
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const payload = {
      name: name.trim(),
      slug: (slug || slugifyInput(name)).trim(),
      division,
      tagline: tagline.trim(),
      shortDescription: shortDescription.trim(),
      overview: overview.trim(),
      category,
      productStatus,
      isPublished: canPublish ? isPublished : Boolean(initial?.isPublished),
      isFeatured,
      sortOrder: Number.isFinite(Number(sortOrder)) ? Number(sortOrder) : 0,
      coverImageId,
      mockupVariant,
      screenshots: screenshots.filter((s) => s.url.trim().length > 0),
      demoVideoUrl: demoVideoUrl.trim() || null,
      demoUrl: demoUrl.trim() || null,
      problemStatement: problemStatement.trim(),
      solutionStatement: solutionStatement.trim(),
      features: features.filter((f) => f.title.trim() && f.description.trim()),
      howItWorks: howItWorks.filter((s) => s.title.trim() && s.description.trim()),
      faqs: faqs.filter((q) => q.question.trim() && q.answer.trim()),
      pricingMode,
      pricingLabel: pricingLabel.trim() || null,
      pricingNote: pricingNote.trim() || null,
      pricingTiers: pricingTiers
        .filter((t) => t.name.trim() && t.price.trim())
        .map((t) => ({
          ...t,
          features: t.features.map((f) => f.trim()).filter(Boolean),
        })),
      primaryCtaLabel: primaryCtaLabel.trim() || "Request a Demo",
      primaryCtaHref: primaryCtaHref.trim() || null,
      secondaryCtaLabel: secondaryCtaLabel.trim(),
      secondaryCtaHref: secondaryCtaHref.trim() || null,
      ctaMode,
      seoTitle: seoTitle.trim() || null,
      seoDescription: seoDescription.trim() || null,
    };

    try {
      if (initial) {
        await api.patch(`/products/${initial.id}`, payload);
      } else {
        await api.post("/products", payload);
      }
      notify(initial ? "Product updated." : "Product created.", "success");
      onSaved();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Failed to save product.", "error");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal
      title={initial ? `Edit ${initial.name}` : "Create Product"}
      wide
      onClose={onClose}
      footer={
        <>
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button
            type="submit"
            form="product-editor-form"
            className="btn btn-primary"
            disabled={busy || uploadingCover || uploadingShot}
          >
            {busy ? "Saving..." : initial ? "Save Changes" : "Create Product"}
          </button>
        </>
      }
    >
      <div className="tabs" style={{ marginBottom: 18, flexWrap: "wrap" }}>
        {(
          [
            ["basics", "Basics & Status"],
            ["story", "Story, Features & FAQ"],
            ["media", "Media & Demo"],
            ["pricing", "Pricing, CTAs & SEO"],
          ] as Array<[EditorTab, string]>
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            className={`tab-btn ${tab === key ? "active" : ""}`}
            onClick={() => setTab(key)}
          >
            {label}
          </button>
        ))}
      </div>

      <form id="product-editor-form" onSubmit={handleSubmit} className="stack">
        {tab === "basics" && (
          <div className="form-grid">
            <Field label="Product Name *">
              <input
                className="input"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (!initial) setSlug(slugifyInput(e.target.value));
                }}
                placeholder="e.g. UPSHIFT Chat"
                required
              />
            </Field>
            <Field label="URL Slug *" hint="Published at /products/<slug>">
              <input
                className="input mono"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="e.g. chat"
                required
              />
            </Field>
            <Field label="Division">
              <select
                className="select"
                value={division}
                onChange={(e) => setDivision(e.target.value as Division)}
              >
                {DIVISIONS.map((d) => (
                  <option key={d} value={d}>{DIVISION_META[d].label}</option>
                ))}
              </select>
            </Field>
            <Field label="Category">
              <select
                className="select"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                {PRODUCT_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </Field>
            <Field label="Development Status *">
              <select
                className="select"
                value={productStatus}
                onChange={(e) => setProductStatus(e.target.value as ProductStatus)}
              >
                {PRODUCT_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {PRODUCT_STATUS_META[s].label} — {PRODUCT_STATUS_META[s].description}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Tagline" span2>
              <input
                className="input"
                value={tagline}
                onChange={(e) => setTagline(e.target.value)}
                placeholder="Short one-line positioning statement"
              />
            </Field>
            <Field label="Short Description *" span2 hint="Shown on product listing cards.">
              <textarea
                className="textarea"
                style={{ minHeight: 72 }}
                value={shortDescription}
                onChange={(e) => setShortDescription(e.target.value)}
                required
              />
            </Field>
            <Field label="Product Overview" span2 hint="Shown in the overview section on the detail page.">
              <textarea
                className="textarea"
                style={{ minHeight: 100 }}
                value={overview}
                onChange={(e) => setOverview(e.target.value)}
              />
            </Field>
            <Field label="Default UI Mockup Preview" hint="Used when no cover image is uploaded.">
              <select
                className="select"
                value={mockupVariant}
                onChange={(e) => setMockupVariant(e.target.value as ProductMockupVariant)}
              >
                {PRODUCT_MOCKUP_VARIANTS.map((v) => (
                  <option key={v} value={v}>
                    {v.charAt(0).toUpperCase() + v.slice(1)} preview
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Sort Order">
              <input
                className="input"
                type="number"
                min={0}
                max={999}
                value={sortOrder}
                onChange={(e) => setSortOrder(Number(e.target.value))}
              />
            </Field>
            <div className="span-2 row" style={{ gap: 20, flexWrap: "wrap", paddingTop: 4 }}>
              <label className="row" style={{ fontSize: 13 }}>
                <input
                  type="checkbox"
                  checked={isFeatured}
                  onChange={(e) => setIsFeatured(e.target.checked)}
                />
                Featured on /products landing page
              </label>
              <label className="row" style={{ fontSize: 13, opacity: canPublish ? 1 : 0.6 }}>
                <input
                  type="checkbox"
                  checked={isPublished}
                  disabled={!canPublish}
                  onChange={(e) => setIsPublished(e.target.checked)}
                />
                Published — show live on /products
              </label>
            </div>
          </div>
        )}

        {tab === "story" && (
          <div className="stack">
            <div className="form-grid">
              <Field label="Problem Statement">
                <textarea
                  className="textarea"
                  value={problemStatement}
                  onChange={(e) => setProblemStatement(e.target.value)}
                />
              </Field>
              <Field label="Solution Statement">
                <textarea
                  className="textarea"
                  value={solutionStatement}
                  onChange={(e) => setSolutionStatement(e.target.value)}
                />
              </Field>
            </div>

            <div className="divider" />

            <div className="row-between">
              <div>
                <div className="field-label">Features ({features.length})</div>
                <div className="field-hint">Key product capabilities rendered in the features grid.</div>
              </div>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() =>
                  setFeatures((prev) => [...prev, { title: "", description: "", icon: "Sparkles" }])
                }
              >
                <Plus size={14} /> Add Feature
              </button>
            </div>
            <div className="stack-sm">
              {features.map((feat, idx) => (
                <div key={idx} className="card card-pad stack-sm" style={{ background: "var(--bg)" }}>
                  <div className="row-between">
                    <span className="subtle">Feature {idx + 1}</span>
                    <button
                      type="button"
                      className="btn btn-ghost btn-icon"
                      onClick={() => setFeatures((prev) => prev.filter((_, i) => i !== idx))}
                      aria-label="Remove feature"
                    >
                      <Trash2 size={14} color="var(--danger)" />
                    </button>
                  </div>
                  <div className="form-grid">
                    <input
                      className="input"
                      placeholder="Feature title"
                      value={feat.title}
                      onChange={(e) =>
                        setFeatures((prev) =>
                          prev.map((item, i) => (i === idx ? { ...item, title: e.target.value } : item))
                        )
                      }
                    />
                    <input
                      className="input"
                      placeholder="Icon name (optional, e.g. Workflow)"
                      value={feat.icon ?? ""}
                      onChange={(e) =>
                        setFeatures((prev) =>
                          prev.map((item, i) => (i === idx ? { ...item, icon: e.target.value } : item))
                        )
                      }
                    />
                  </div>
                  <textarea
                    className="textarea"
                    style={{ minHeight: 60 }}
                    placeholder="Concise description"
                    value={feat.description}
                    onChange={(e) =>
                      setFeatures((prev) =>
                        prev.map((item, i) =>
                          i === idx ? { ...item, description: e.target.value } : item
                        )
                      )
                    }
                  />
                </div>
              ))}
            </div>

            <div className="divider" />

            <div className="row-between">
              <div>
                <div className="field-label">How It Works ({howItWorks.length})</div>
                <div className="field-hint">Step-by-step rollout or product workflow.</div>
              </div>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() =>
                  setHowItWorks((prev) => [
                    ...prev,
                    { step: String(prev.length + 1).padStart(2, "0"), title: "", description: "" },
                  ])
                }
              >
                <Plus size={14} /> Add Step
              </button>
            </div>
            <div className="stack-sm">
              {howItWorks.map((st, idx) => (
                <div key={idx} className="card card-pad stack-sm" style={{ background: "var(--bg)" }}>
                  <div className="row" style={{ gap: 8 }}>
                    <input
                      className="input mono"
                      style={{ width: 64 }}
                      value={st.step}
                      onChange={(e) =>
                        setHowItWorks((prev) =>
                          prev.map((item, i) => (i === idx ? { ...item, step: e.target.value } : item))
                        )
                      }
                    />
                    <input
                      className="input"
                      placeholder="Step title"
                      value={st.title}
                      onChange={(e) =>
                        setHowItWorks((prev) =>
                          prev.map((item, i) => (i === idx ? { ...item, title: e.target.value } : item))
                        )
                      }
                    />
                    <button
                      type="button"
                      className="btn btn-ghost btn-icon"
                      onClick={() => setHowItWorks((prev) => prev.filter((_, i) => i !== idx))}
                      aria-label="Remove step"
                    >
                      <Trash2 size={14} color="var(--danger)" />
                    </button>
                  </div>
                  <textarea
                    className="textarea"
                    style={{ minHeight: 56 }}
                    placeholder="What happens in this step"
                    value={st.description}
                    onChange={(e) =>
                      setHowItWorks((prev) =>
                        prev.map((item, i) =>
                          i === idx ? { ...item, description: e.target.value } : item
                        )
                      )
                    }
                  />
                </div>
              ))}
            </div>

            <div className="divider" />

            <div className="row-between">
              <div>
                <div className="field-label">FAQs ({faqs.length})</div>
                <div className="field-hint">Honest answers about availability, setup, and pricing.</div>
              </div>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setFaqs((prev) => [...prev, { question: "", answer: "" }])}
              >
                <Plus size={14} /> Add FAQ
              </button>
            </div>
            <div className="stack-sm">
              {faqs.map((fq, idx) => (
                <div key={idx} className="card card-pad stack-sm" style={{ background: "var(--bg)" }}>
                  <div className="row" style={{ gap: 8 }}>
                    <input
                      className="input"
                      placeholder="Question"
                      value={fq.question}
                      onChange={(e) =>
                        setFaqs((prev) =>
                          prev.map((item, i) => (i === idx ? { ...item, question: e.target.value } : item))
                        )
                      }
                    />
                    <button
                      type="button"
                      className="btn btn-ghost btn-icon"
                      onClick={() => setFaqs((prev) => prev.filter((_, i) => i !== idx))}
                      aria-label="Remove FAQ"
                    >
                      <Trash2 size={14} color="var(--danger)" />
                    </button>
                  </div>
                  <textarea
                    className="textarea"
                    style={{ minHeight: 60 }}
                    placeholder="Answer"
                    value={fq.answer}
                    onChange={(e) =>
                      setFaqs((prev) =>
                        prev.map((item, i) => (i === idx ? { ...item, answer: e.target.value } : item))
                      )
                    }
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === "media" && (
          <div className="stack">
            <div className="field">
              <span className="field-label">Cover Image (optional — falls back to UI mockup preview)</span>
              <input
                ref={coverFileRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                hidden
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) void handleCoverUpload(f);
                }}
              />
              <div className="row" style={{ gap: 12, flexWrap: "wrap" }}>
                {coverImageUrl ? (
                  <div
                    style={{
                      position: "relative",
                      width: 200,
                      height: 112,
                      borderRadius: 10,
                      overflow: "hidden",
                      border: "1px solid var(--border)",
                    }}
                  >
                    <img
                      src={coverImageUrl}
                      alt="Product cover preview"
                      style={{ width: "100%", height: "100%", objectFit: "cover" }}
                    />
                    <button
                      type="button"
                      className="btn btn-secondary btn-icon"
                      style={{ position: "absolute", top: 6, right: 6, width: 24, height: 24 }}
                      onClick={() => {
                        setCoverImageId(null);
                        setCoverImageUrl(null);
                      }}
                      aria-label="Remove cover image"
                    >
                      <X size={12} />
                    </button>
                  </div>
                ) : (
                  <div
                    style={{
                      width: 200,
                      height: 112,
                      borderRadius: 10,
                      border: "1px dashed var(--border-strong)",
                      background: "var(--bg)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: "var(--text-tertiary)",
                      fontSize: 12,
                      gap: 6,
                    }}
                  >
                    <ImageIcon size={18} /> Using {mockupVariant} mockup
                  </div>
                )}
                <button
                  type="button"
                  className="btn btn-secondary"
                  disabled={uploadingCover}
                  onClick={() => coverFileRef.current?.click()}
                >
                  <Upload size={14} /> {uploadingCover ? "Uploading..." : "Upload Cover Image"}
                </button>
              </div>
            </div>

            <div className="form-grid">
              <Field label="Demo Video URL" hint="YouTube, Vimeo, or direct MP4/WebM URL.">
                <input
                  className="input"
                  value={demoVideoUrl}
                  onChange={(e) => setDemoVideoUrl(e.target.value)}
                  placeholder="https://youtube.com/watch?v=..."
                />
              </Field>
              <Field label="Interactive Demo URL" hint="External live sandbox or demo link (if available).">
                <input
                  className="input"
                  value={demoUrl}
                  onChange={(e) => setDemoUrl(e.target.value)}
                  placeholder="https://..."
                />
              </Field>
            </div>

            <div className="divider" />

            <div className="row-between" style={{ flexWrap: "wrap", gap: 8 }}>
              <div>
                <div className="field-label">Product Screenshots ({screenshots.length})</div>
                <div className="field-hint">Upload images to Supabase Storage or paste an https URL.</div>
              </div>
              <div className="row" style={{ gap: 8 }}>
                <input
                  ref={shotFileRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  hidden
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) void handleScreenshotUpload(f);
                  }}
                />
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  disabled={uploadingShot}
                  onClick={() => shotFileRef.current?.click()}
                >
                  <Upload size={13} /> {uploadingShot ? "Uploading..." : "Upload Screenshot"}
                </button>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() =>
                    setScreenshots((prev) => [
                      ...prev,
                      {
                        id: `shot-${Date.now()}`,
                        url: "",
                        title: `View ${prev.length + 1}`,
                        caption: "",
                        alt: `${name || "Product"} screenshot`,
                      },
                    ])
                  }
                >
                  <Plus size={13} /> Add URL
                </button>
              </div>
            </div>

            <div className="stack-sm">
              {screenshots.map((shot, idx) => (
                <div key={shot.id} className="card card-pad stack-sm" style={{ background: "var(--bg)" }}>
                  <div className="row-between">
                    <span className="subtle">Screenshot #{idx + 1}</span>
                    <div className="row" style={{ gap: 2 }}>
                      <button
                        type="button"
                        className="btn btn-ghost btn-icon"
                        disabled={idx === 0}
                        onClick={() => moveShot(idx, -1)}
                        aria-label="Move up"
                      >
                        <ArrowUp size={14} />
                      </button>
                      <button
                        type="button"
                        className="btn btn-ghost btn-icon"
                        disabled={idx === screenshots.length - 1}
                        onClick={() => moveShot(idx, 1)}
                        aria-label="Move down"
                      >
                        <ArrowDown size={14} />
                      </button>
                      <button
                        type="button"
                        className="btn btn-ghost btn-icon"
                        onClick={() => setScreenshots((prev) => prev.filter((_, i) => i !== idx))}
                        aria-label="Remove screenshot"
                      >
                        <Trash2 size={14} color="var(--danger)" />
                      </button>
                    </div>
                  </div>
                  <div className="form-grid">
                    <input
                      className="input"
                      placeholder="Image URL"
                      value={shot.url}
                      onChange={(e) =>
                        setScreenshots((prev) =>
                          prev.map((s, i) => (i === idx ? { ...s, url: e.target.value } : s))
                        )
                      }
                    />
                    <input
                      className="input"
                      placeholder="Title"
                      value={shot.title}
                      onChange={(e) =>
                        setScreenshots((prev) =>
                          prev.map((s, i) => (i === idx ? { ...s, title: e.target.value } : s))
                        )
                      }
                    />
                    <input
                      className="input"
                      placeholder="Alt text"
                      value={shot.alt}
                      onChange={(e) =>
                        setScreenshots((prev) =>
                          prev.map((s, i) => (i === idx ? { ...s, alt: e.target.value } : s))
                        )
                      }
                    />
                    <input
                      className="input"
                      placeholder="Caption (optional)"
                      value={shot.caption ?? ""}
                      onChange={(e) =>
                        setScreenshots((prev) =>
                          prev.map((s, i) => (i === idx ? { ...s, caption: e.target.value } : s))
                        )
                      }
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === "pricing" && (
          <div className="stack">
            <div className="form-grid">
              <Field label="Pricing Mode">
                <select
                  className="select"
                  value={pricingMode}
                  onChange={(e) => setPricingMode(e.target.value as ProductPricingMode)}
                >
                  {PRODUCT_PRICING_MODES.map((m) => (
                    <option key={m} value={m}>{PRODUCT_PRICING_MODE_LABELS[m]}</option>
                  ))}
                </select>
              </Field>
              <Field label="Pricing Label" hint="e.g. Pre-launch · Custom quote">
                <input
                  className="input"
                  value={pricingLabel}
                  onChange={(e) => setPricingLabel(e.target.value)}
                />
              </Field>
              <Field label="Pricing Note" span2>
                <input
                  className="input"
                  value={pricingNote}
                  onChange={(e) => setPricingNote(e.target.value)}
                  placeholder="Clarify pilot terms or pre-launch status honestly."
                />
              </Field>
            </div>

            {pricingMode === "tiers" && (
              <div className="stack-sm">
                <div className="row-between">
                  <span className="field-label">Pricing Tiers ({pricingTiers.length})</span>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() =>
                      setPricingTiers((prev) => [
                        ...prev,
                        { name: "", price: "", period: "/month", description: "", features: [], highlighted: false },
                      ])
                    }
                  >
                    <Plus size={13} /> Add Tier
                  </button>
                </div>
                {pricingTiers.map((tier, idx) => (
                  <div key={idx} className="card card-pad stack-sm" style={{ background: "var(--bg)" }}>
                    <div className="row-between">
                      <label className="row" style={{ fontSize: 12.5 }}>
                        <input
                          type="checkbox"
                          checked={Boolean(tier.highlighted)}
                          onChange={(e) =>
                            setPricingTiers((prev) =>
                              prev.map((t, i) => (i === idx ? { ...t, highlighted: e.target.checked } : t))
                            )
                          }
                        />
                        Highlight tier
                      </label>
                      <button
                        type="button"
                        className="btn btn-ghost btn-icon"
                        onClick={() => setPricingTiers((prev) => prev.filter((_, i) => i !== idx))}
                        aria-label="Remove tier"
                      >
                        <Trash2 size={14} color="var(--danger)" />
                      </button>
                    </div>
                    <div className="form-grid">
                      <input
                        className="input"
                        placeholder="Tier name (e.g. Starter)"
                        value={tier.name}
                        onChange={(e) =>
                          setPricingTiers((prev) =>
                            prev.map((t, i) => (i === idx ? { ...t, name: e.target.value } : t))
                          )
                        }
                      />
                      <div className="row">
                        <input
                          className="input"
                          placeholder="Price (e.g. ₹4,999 or Custom)"
                          value={tier.price}
                          onChange={(e) =>
                            setPricingTiers((prev) =>
                              prev.map((t, i) => (i === idx ? { ...t, price: e.target.value } : t))
                            )
                          }
                        />
                        <input
                          className="input"
                          style={{ width: 110 }}
                          placeholder="/month"
                          value={tier.period ?? ""}
                          onChange={(e) =>
                            setPricingTiers((prev) =>
                              prev.map((t, i) => (i === idx ? { ...t, period: e.target.value } : t))
                            )
                          }
                        />
                      </div>
                      <input
                        className="input span-2"
                        placeholder="Short tier description"
                        value={tier.description}
                        onChange={(e) =>
                          setPricingTiers((prev) =>
                            prev.map((t, i) => (i === idx ? { ...t, description: e.target.value } : t))
                          )
                        }
                      />
                      <textarea
                        className="textarea span-2"
                        style={{ minHeight: 68 }}
                        placeholder="Included features (one per line)"
                        value={tier.features.join("\n")}
                        onChange={(e) =>
                          setPricingTiers((prev) =>
                            prev.map((t, i) =>
                              i === idx
                                ? { ...t, features: e.target.value.split(/\r?\n/) }
                                : t
                            )
                          )
                        }
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="divider" />

            <div className="form-grid">
              <Field label="CTA Mode">
                <select
                  className="select"
                  value={ctaMode}
                  onChange={(e) => setCtaMode(e.target.value as ProductCtaMode)}
                >
                  {PRODUCT_CTA_MODES.map((m) => (
                    <option key={m} value={m}>
                      {m === "demo_and_waitlist"
                        ? "Demo + Early Access Waitlist"
                        : m === "demo"
                        ? "Request a Demo only"
                        : m === "waitlist"
                        ? "Early Access Waitlist only"
                        : "External Link"}
                    </option>
                  ))}
                </select>
              </Field>
              <div />
              <Field label="Primary CTA Label">
                <input
                  className="input"
                  value={primaryCtaLabel}
                  onChange={(e) => setPrimaryCtaLabel(e.target.value)}
                />
              </Field>
              <Field label="Primary CTA Link (optional)" hint="Defaults to #request-demo">
                <input
                  className="input"
                  value={primaryCtaHref}
                  onChange={(e) => setPrimaryCtaHref(e.target.value)}
                  placeholder="#request-demo or https://..."
                />
              </Field>
              <Field label="Secondary CTA Label">
                <input
                  className="input"
                  value={secondaryCtaLabel}
                  onChange={(e) => setSecondaryCtaLabel(e.target.value)}
                />
              </Field>
              <Field label="Secondary CTA Link (optional)" hint="Defaults to /contact?intent=start-project">
                <input
                  className="input"
                  value={secondaryCtaHref}
                  onChange={(e) => setSecondaryCtaHref(e.target.value)}
                  placeholder="#early-access or https://..."
                />
              </Field>
            </div>

            <div className="divider" />

            <div className="form-grid">
              <Field label="SEO Title" span2>
                <input
                  className="input"
                  value={seoTitle}
                  onChange={(e) => setSeoTitle(e.target.value)}
                  placeholder="Unique page title for search & social previews"
                />
              </Field>
              <Field label="SEO Meta Description" span2>
                <textarea
                  className="textarea"
                  style={{ minHeight: 72 }}
                  value={seoDescription}
                  onChange={(e) => setSeoDescription(e.target.value)}
                  placeholder="Concise, accurate description (140–160 chars recommended)"
                />
              </Field>
            </div>
          </div>
        )}
      </form>
    </Modal>
  );
}
