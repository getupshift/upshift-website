import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowUp,
  ArrowDown,
  CheckCircle2,
  Download,
  Film,
  Plus,
  RefreshCw,
  Sparkles,
  Trash2,
  Upload,
} from "lucide-react";
import {
  VIDEO_ASPECT_RATIOS,
  VIDEO_STYLES,
  VIDEO_STYLE_LABELS,
  type VideoAspectRatio,
  type VideoStyle,
} from "../../../../shared/constants.ts";
import type { MediaAsset, VideoProject, VideoProviderStatus, VideoScene } from "../../../../shared/types/index.ts";
import { api } from "../../services/api.ts";
import { useAuth } from "../../hooks/useAuth.tsx";
import { useToast } from "../../hooks/useToast.tsx";
import { Badge, Field, LoadingBlock, PageHeader } from "../../components/UI.tsx";

const STEPS = [
  "Project Brief",
  "Preferences",
  "AI Scriptwriter",
  "Generate / Upload",
  "Assemble",
  "Export",
] as const;

export function VideoProjectDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { can } = useAuth();
  const { notify } = useToast();
  const [step, setStep] = useState(0);
  const [vp, setVp] = useState<VideoProject | null>(null);
  const [providers, setProviders] = useState<VideoProviderStatus[]>([]);
  const [ffmpegAvailable, setFfmpegAvailable] = useState(false);
  const [llmInfo, setLlmInfo] = useState<{ id: string; configured: boolean; label: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [activeSceneIndex, setActiveSceneIndex] = useState(0);
  const [scriptDraft, setScriptDraft] = useState({
    hooks: "",
    adScript: "",
    voiceoverScript: "",
    captions: "",
    cta: "",
  });
  const clipInputRef = useRef<HTMLInputElement | null>(null);
  const uploadTargetScene = useRef<string | null>(null);

  const load = useCallback(async () => {
    if (!id) return;
    try {
      const [projRes, provRes] = await Promise.all([
        api.get<VideoProject>(`/video/projects/${id}`),
        api.get<{
          providers: VideoProviderStatus[];
          ffmpegAvailable: boolean;
          llmProvider: { id: string; configured: boolean; label: string };
        }>("/video/providers"),
      ]);
      setVp(projRes.data);
      setProviders(provRes.data.providers);
      setFfmpegAvailable(provRes.data.ffmpegAvailable);
      setLlmInfo(provRes.data.llmProvider);
      setScriptDraft({
        hooks: (projRes.data.scriptData.hooks ?? []).join("\n"),
        adScript: projRes.data.scriptData.adScript ?? "",
        voiceoverScript: projRes.data.scriptData.voiceoverScript ?? "",
        captions: (projRes.data.scriptData.captions ?? []).join("\n"),
        cta: projRes.data.scriptData.cta ?? "",
      });
    } catch (err) {
      notify(err instanceof Error ? err.message : "Could not load video project.", "error");
    }
  }, [id, notify]);

  useEffect(() => { void load(); }, [load]);

  if (!vp) return <div className="card"><LoadingBlock rows={6} /></div>;

  const scenes = vp.scenes ?? [];
  const hfProvider = providers.find((p) => p.kind === "huggingface_space");

  const saveBrief = async (patch: Record<string, unknown>) => {
    setBusy(true);
    try {
      await api.patch(`/video/projects/${vp.id}`, patch);
      notify("Saved changes.", "success");
      await load();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Save failed.", "error");
    } finally {
      setBusy(false);
    }
  };

  const generateScript = async () => {
    setBusy(true);
    try {
      await api.post(`/video/projects/${vp.id}/script`, { durationSec: 30, sceneCount: 4 });
      notify("AI script and scene plan generated.", "success");
      await load();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Script generation unavailable.", "error");
    } finally {
      setBusy(false);
    }
  };

  const saveScript = async (approve = false) => {
    await saveBrief({
      scriptData: {
        ...vp.scriptData,
        hooks: scriptDraft.hooks.split(/\r?\n/).map((s) => s.trim()).filter(Boolean),
        adScript: scriptDraft.adScript,
        voiceoverScript: scriptDraft.voiceoverScript,
        captions: scriptDraft.captions.split(/\r?\n/).map((s) => s.trim()).filter(Boolean),
        cta: scriptDraft.cta,
      },
      scriptApproved: approve ? true : vp.scriptApproved,
    });
    if (approve) setStep(3);
  };

  const addScene = async () => {
    await api.post(`/video/projects/${vp.id}/scenes`, {
      sceneOrder: scenes.length + 1,
      title: `Scene ${scenes.length + 1}`,
      durationSec: 5,
      visualPrompt: `${vp.brandName} ${vp.visualStyle} product showcase`,
    });
    await load();
  };

  const moveScene = async (index: number, delta: -1 | 1) => {
    const targetIdx = index + delta;
    if (targetIdx < 0 || targetIdx >= scenes.length) return;
    const a = scenes[index];
    const b = scenes[targetIdx];
    await Promise.all([
      api.patch(`/video/projects/${vp.id}/scenes/${a.id}`, { sceneOrder: b.sceneOrder }),
      api.patch(`/video/projects/${vp.id}/scenes/${b.id}`, { sceneOrder: a.sceneOrder }),
    ]);
    await load();
  };

  const deleteScene = async (sceneId: string) => {
    await api.del(`/video/projects/${vp.id}/scenes/${sceneId}`);
    await load();
  };

  const handleSceneClipUpload = async (file: File) => {
    const sceneId = uploadTargetScene.current;
    if (!sceneId) return;
    setBusy(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("assetType", "video");
      fd.append("folder", "video-scenes");
      fd.append("isPublic", "false");
      const uploaded = await api.post<MediaAsset>("/media/upload", fd);
      await api.patch(`/video/projects/${vp.id}/scenes/${sceneId}`, {
        clipAssetId: uploaded.data.id,
        providerId: "manual_upload",
      });
      notify("Scene video clip uploaded.", "success");
      await load();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Clip upload failed.", "error");
    } finally {
      setBusy(false);
      if (clipInputRef.current) clipInputRef.current.value = "";
    }
  };

  const queueSceneGeneration = async (scene: VideoScene) => {
    if (!hfProvider || hfProvider.availability === "not_configured") {
      notify("No Hugging Face Space configured. Upload a scene video manually.", "error");
      return;
    }
    setBusy(true);
    try {
      await api.post(`/video/projects/${vp.id}/scenes/${scene.id}/generate`, {
        providerId: hfProvider.id,
      });
      notify("Scene submitted to Hugging Face queue.", "success");
      await load();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Generation failed.", "error");
      await load();
    } finally {
      setBusy(false);
    }
  };

  const runServerExport = async () => {
    setBusy(true);
    try {
      await api.post(`/video/projects/${vp.id}/assemble`, {
        includeSubtitles: vp.audioConfig?.includeSubtitles ?? true,
        musicVolume: vp.audioConfig?.musicVolume ?? 0.25,
        logoPosition: vp.audioConfig?.logoPosition ?? "top-right",
      });
      notify("MP4 video exported successfully!", "success");
      await load();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Assembly failed.", "error");
    } finally {
      setBusy(false);
    }
  };

  const playableScenes = scenes.filter((s) => Boolean(s.clipUrl));
  const currentPreviewScene = playableScenes[activeSceneIndex] ?? null;

  return (
    <>
      <Link to="/video-studio" className="btn btn-ghost btn-sm" style={{ marginBottom: 10 }}>
        <ArrowLeft size={14} /> Back to Studio Library
      </Link>

      <PageHeader
        title={vp.title}
        subtitle={`${vp.brandName} · ${vp.aspectRatio} · ${VIDEO_STYLE_LABELS[vp.visualStyle]}`}
        actions={
          <Badge tone={vp.exportStatus === "exported" ? "green" : vp.generationStatus === "failed" ? "red" : "blue"}>
            {vp.exportStatus === "exported" ? "Exported" : vp.generationStatus}
          </Badge>
        }
      />

      <input
        ref={clipInputRef}
        type="file"
        accept="video/mp4,video/webm,video/quicktime"
        hidden
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) void handleSceneClipUpload(f);
        }}
      />

      {/* 6-Step Wizard Bar */}
      <div className="stepper">
        {STEPS.map((label, idx) => (
          <button
            key={label}
            type="button"
            onClick={() => setStep(idx)}
            className={`step-pill ${step === idx ? "active" : idx < step ? "done" : ""}`}
          >
            <span className="step-num">{idx + 1}</span>
            <span className="truncate">{label}</span>
          </button>
        ))}
      </div>

      {/* STEP 1: BRIEF */}
      {step === 0 && (
        <div className="card card-pad stack">
          <h2 className="card-title">Step 1 — Project Brief</h2>
          <div className="form-grid">
            <Field label="Brand Name">
              <input className="input" defaultValue={vp.brandName} onBlur={(e) => void saveBrief({ brandName: e.target.value })} />
            </Field>
            <Field label="Product / Service">
              <input className="input" defaultValue={vp.productService} onBlur={(e) => void saveBrief({ productService: e.target.value })} />
            </Field>
            <Field label="Target Audience">
              <input className="input" defaultValue={vp.targetAudience ?? ""} onBlur={(e) => void saveBrief({ targetAudience: e.target.value })} />
            </Field>
            <Field label="Platform / Objective">
              <input className="input" defaultValue={`${vp.platform ?? ""} ${vp.objective ? `— ${vp.objective}` : ""}`} readOnly />
            </Field>
            <Field label="Description" span2>
              <textarea className="textarea" defaultValue={vp.description} onBlur={(e) => void saveBrief({ description: e.target.value })} />
            </Field>
          </div>
          <div className="row" style={{ justifyContent: "flex-end" }}>
            <button type="button" className="btn btn-primary" onClick={() => setStep(1)}>Next: Preferences →</button>
          </div>
        </div>
      )}

      {/* STEP 2: PREFERENCES */}
      {step === 1 && (
        <div className="card card-pad stack">
          <h2 className="card-title">Step 2 — Video Format &amp; Aesthetic</h2>
          <div>
            <div className="field-label" style={{ marginBottom: 8 }}>Aspect Ratio</div>
            <div className="row" style={{ flexWrap: "wrap" }}>
              {VIDEO_ASPECT_RATIOS.map((ratio) => (
                <button
                  key={ratio}
                  type="button"
                  onClick={() => void saveBrief({ aspectRatio: ratio as VideoAspectRatio })}
                  className={`btn ${vp.aspectRatio === ratio ? "btn-primary" : "btn-secondary"}`}
                >
                  {ratio}
                </button>
              ))}
            </div>
          </div>
          <div>
            <div className="field-label" style={{ marginBottom: 8 }}>Visual Direction</div>
            <div className="grid-3">
              {VIDEO_STYLES.map((style) => (
                <button
                  key={style}
                  type="button"
                  onClick={() => void saveBrief({ visualStyle: style as VideoStyle })}
                  className="card card-pad"
                  style={{
                    cursor: "pointer",
                    textAlign: "left",
                    borderColor: vp.visualStyle === style ? "var(--primary)" : "var(--border)",
                    background: vp.visualStyle === style ? "var(--primary-soft)" : "var(--surface)",
                  }}
                >
                  <div style={{ fontWeight: 600, fontSize: 13.5 }}>{VIDEO_STYLE_LABELS[style]}</div>
                </button>
              ))}
            </div>
          </div>
          <div className="row-between">
            <button type="button" className="btn btn-secondary" onClick={() => setStep(0)}>← Back</button>
            <button type="button" className="btn btn-primary" onClick={() => setStep(2)}>Next: AI Scriptwriter →</button>
          </div>
        </div>
      )}

      {/* STEP 3: AI SCRIPTWRITER */}
      {step === 2 && (
        <div className="card card-pad stack">
          <div className="row-between" style={{ flexWrap: "wrap" }}>
            <div>
              <h2 className="card-title">Step 3 — AI Scriptwriter</h2>
              <p className="card-desc">
                Provider: <strong>{llmInfo?.label ?? "Checking..."}</strong>{" "}
                {llmInfo?.configured ? "(Ready)" : "(Configure free API key in backend/.env or write manually)"}
              </p>
            </div>
            <div className="row">
              {vp.scriptApproved && <Badge tone="green"><CheckCircle2 size={12} /> Approved</Badge>}
              {can("video.write") && (
                <button type="button" className="btn btn-primary" disabled={busy || !llmInfo?.configured} onClick={() => void generateScript()}>
                  <Sparkles size={15} /> {busy ? "Generating..." : "Generate with AI"}
                </button>
              )}
            </div>
          </div>

          <div className="form-grid">
            <Field label="Opening Hooks (one per line)">
              <textarea className="textarea" value={scriptDraft.hooks} onChange={(e) => setScriptDraft((s) => ({ ...s, hooks: e.target.value }))} />
            </Field>
            <Field label="On-Screen Captions (one per line)">
              <textarea className="textarea" value={scriptDraft.captions} onChange={(e) => setScriptDraft((s) => ({ ...s, captions: e.target.value }))} />
            </Field>
            <Field label="Full Advertising Script" span2>
              <textarea className="textarea" style={{ minHeight: 110 }} value={scriptDraft.adScript} onChange={(e) => setScriptDraft((s) => ({ ...s, adScript: e.target.value }))} />
            </Field>
            <Field label="Voiceover Script" span2>
              <textarea className="textarea" value={scriptDraft.voiceoverScript} onChange={(e) => setScriptDraft((s) => ({ ...s, voiceoverScript: e.target.value }))} />
            </Field>
            <Field label="Call to Action (CTA)" span2>
              <input className="input" value={scriptDraft.cta} onChange={(e) => setScriptDraft((s) => ({ ...s, cta: e.target.value }))} />
            </Field>
          </div>

          <div className="row-between" style={{ flexWrap: "wrap" }}>
            <button type="button" className="btn btn-secondary" onClick={() => setStep(1)}>← Back</button>
            <div className="row">
              <button type="button" className="btn btn-secondary" disabled={busy} onClick={() => void saveScript(false)}>Save Draft</button>
              <button type="button" className="btn btn-primary" disabled={busy} onClick={() => void saveScript(true)}>
                <CheckCircle2 size={15} /> Approve Script &amp; Continue
              </button>
            </div>
          </div>
        </div>
      )}

      {/* STEP 4: SCENE GENERATION / UPLOAD */}
      {step === 3 && (
        <div className="card card-pad stack">
          <div className="row-between" style={{ flexWrap: "wrap" }}>
            <div>
              <h2 className="card-title">Step 4 — Scenes &amp; Video Generation Queue</h2>
              <p className="card-desc">
                HF Space: {hfProvider ? `${hfProvider.name} (${hfProvider.availability.replace("_", " ")})` : "Not configured"}. Manual clip upload is always available.
              </p>
            </div>
            {can("video.write") && (
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => void addScene()}>
                <Plus size={14} /> Add Scene
              </button>
            )}
          </div>

          {scenes.length === 0 ? (
            <div className="muted" style={{ padding: 24, textAlign: "center" }}>
              No scenes yet. Add a scene or generate a script breakdown in Step 3.
            </div>
          ) : (
            <div className="stack">
              {scenes.map((scene, idx) => (
                <div key={scene.id} style={{ padding: 14, borderRadius: 12, border: "1px solid var(--border)", background: "var(--bg)" }}>
                  <div className="row-between" style={{ marginBottom: 8, flexWrap: "wrap" }}>
                    <div className="row">
                      <Badge tone="neutral">#{scene.sceneOrder}</Badge>
                      <strong style={{ fontSize: 13.5 }}>{scene.title}</strong>
                      <span className="subtle">{scene.durationSec}s</span>
                      <Badge tone={scene.generationStatus === "completed" ? "green" : scene.generationStatus === "failed" ? "red" : "amber"}>
                        {scene.generationStatus}
                      </Badge>
                    </div>
                    <div className="row">
                      <button type="button" className="btn btn-ghost btn-icon" disabled={idx === 0} onClick={() => void moveScene(idx, -1)} aria-label="Move up"><ArrowUp size={14} /></button>
                      <button type="button" className="btn btn-ghost btn-icon" disabled={idx === scenes.length - 1} onClick={() => void moveScene(idx, 1)} aria-label="Move down"><ArrowDown size={14} /></button>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        disabled={busy}
                        onClick={() => {
                          uploadTargetScene.current = scene.id;
                          clipInputRef.current?.click();
                        }}
                      >
                        <Upload size={13} /> Upload Clip
                      </button>
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        disabled={busy || !hfProvider || hfProvider.availability === "not_configured"}
                        onClick={() => void queueSceneGeneration(scene)}
                      >
                        <RefreshCw size={13} /> {scene.retryCount > 0 ? "Retry HF" : "Generate (HF)"}
                      </button>
                      <button type="button" className="btn btn-ghost btn-icon" onClick={() => void deleteScene(scene.id)} aria-label="Delete scene">
                        <Trash2 size={14} color="var(--danger)" />
                      </button>
                    </div>
                  </div>
                  <div className="muted" style={{ fontSize: 12.5 }}>Prompt: {scene.visualPrompt}</div>
                  {scene.errorMessage && (
                    <div className="banner banner-danger" style={{ marginTop: 8, marginBottom: 0, padding: "8px 10px", fontSize: 12 }}>
                      {scene.errorMessage}
                    </div>
                  )}
                  {scene.clipUrl && (
                    <video src={scene.clipUrl} controls preload="metadata" style={{ marginTop: 10, width: "100%", maxWidth: 320, borderRadius: 8 }} />
                  )}
                </div>
              ))}
            </div>
          )}

          <div className="row-between">
            <button type="button" className="btn btn-secondary" onClick={() => setStep(2)}>← Back</button>
            <button type="button" className="btn btn-primary" onClick={() => setStep(4)}>Next: Assemble →</button>
          </div>
        </div>
      )}

      {/* STEP 5: ASSEMBLY & PREVIEW */}
      {step === 4 && (
        <div className="card card-pad stack">
          <h2 className="card-title">Step 5 — Scene Sequencer &amp; Assembly</h2>
          {!ffmpegAvailable && (
            <div className="banner banner-warning" style={{ marginBottom: 0 }}>
              Server FFmpeg is not installed yet. Install free via <code className="mono">winget install Gyan.FFmpeg</code> and restart
              <code className="mono"> /backend</code> to enable server-side MP4 concatenation &amp; export.
              Sequential scene preview works right now below.
            </div>
          )}

          <div className="grid-2" style={{ alignItems: "start" }}>
            <div className="card" style={{ padding: 14, background: "#0F1117", color: "#fff" }}>
              {currentPreviewScene?.clipUrl ? (
                <video
                  key={currentPreviewScene.id}
                  src={currentPreviewScene.clipUrl}
                  controls
                  autoPlay={false}
                  preload="metadata"
                  onEnded={() => setActiveSceneIndex((i) => (i + 1 < playableScenes.length ? i + 1 : 0))}
                  style={{ width: "100%", maxHeight: 340, borderRadius: 8, background: "#000" }}
                />
              ) : (
                <div style={{ padding: "80px 20px", textAlign: "center", color: "#9aa0ad", fontSize: 13 }}>
                  <Film size={28} style={{ marginBottom: 8 }} />
                  <div>Upload at least one video clip in Step 4 to preview sequence.</div>
                </div>
              )}
              {currentPreviewScene?.captionText && (
                <div style={{ marginTop: 8, textAlign: "center", fontSize: 13, fontWeight: 600 }}>
                  {currentPreviewScene.captionText}
                </div>
              )}
            </div>

            <div className="stack">
              <div className="field-label">Overlay &amp; Audio Options</div>
              <Field label="Logo Position">
                <select
                  className="select"
                  value={vp.audioConfig?.logoPosition ?? "top-right"}
                  onChange={(e) => void saveBrief({ audioConfig: { ...vp.audioConfig, logoPosition: e.target.value } })}
                >
                  <option value="top-left">Top Left</option>
                  <option value="top-right">Top Right</option>
                  <option value="bottom-left">Bottom Left</option>
                  <option value="bottom-right">Bottom Right</option>
                </select>
              </Field>
              <label className="row" style={{ fontSize: 13 }}>
                <input
                  type="checkbox"
                  checked={vp.audioConfig?.includeSubtitles ?? true}
                  onChange={(e) => void saveBrief({ audioConfig: { ...vp.audioConfig, includeSubtitles: e.target.checked } })}
                />
                Include captions/subtitles on export
              </label>
              <Field label={`Background Music Volume (${Math.round((vp.audioConfig?.musicVolume ?? 0.25) * 100)}%)`}>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={vp.audioConfig?.musicVolume ?? 0.25}
                  onChange={(e) => void saveBrief({ audioConfig: { ...vp.audioConfig, musicVolume: Number(e.target.value) } })}
                />
              </Field>
              <div className="stack-sm">
                <span className="subtle">Scene Playlist ({playableScenes.length} ready)</span>
                {playableScenes.map((s, idx) => (
                  <button
                    key={s.id}
                    type="button"
                    className={`btn btn-sm ${idx === activeSceneIndex ? "btn-primary" : "btn-secondary"}`}
                    style={{ justifyContent: "flex-start" }}
                    onClick={() => setActiveSceneIndex(idx)}
                  >
                    #{s.sceneOrder} — {s.title} ({s.durationSec}s)
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="row-between">
            <button type="button" className="btn btn-secondary" onClick={() => setStep(3)}>← Back</button>
            <button type="button" className="btn btn-primary" onClick={() => setStep(5)}>Next: Export →</button>
          </div>
        </div>
      )}

      {/* STEP 6: EXPORT */}
      {step === 5 && (
        <div className="card card-pad stack">
          <h2 className="card-title">Step 6 — Export &amp; Download</h2>
          <p className="muted" style={{ margin: 0 }}>
            Exports are saved in the private <code className="mono">media-private</code> bucket and remain linked to your project history.
          </p>

          <div className="row" style={{ flexWrap: "wrap" }}>
            <button
              type="button"
              className="btn btn-primary"
              disabled={busy || !ffmpegAvailable || playableScenes.length === 0}
              onClick={() => void runServerExport()}
            >
              <Film size={15} /> {busy ? "Assembling MP4..." : "Assemble & Export MP4 (FFmpeg)"}
            </button>
            {vp.exportUrl && (
              <a href={vp.exportUrl} download={`${vp.title}.mp4`} className="btn btn-secondary">
                <Download size={15} /> Download Latest Export
              </a>
            )}
          </div>

          {vp.exportUrl && (
            <video src={vp.exportUrl} controls preload="metadata" style={{ width: "100%", maxWidth: 520, borderRadius: 12 }} />
          )}

          {!ffmpegAvailable && (
            <div className="banner banner-info" style={{ marginBottom: 0 }}>
              FFmpeg is currently unavailable on the host machine. Install FFmpeg free (<code className="mono">winget install Gyan.FFmpeg</code>) or download individual scene clips from Step 4.
            </div>
          )}

          <div className="row-between">
            <button type="button" className="btn btn-secondary" onClick={() => setStep(4)}>← Back</button>
            <Link to="/video-studio" className="btn btn-secondary">Return to Library</Link>
          </div>
        </div>
      )}
    </>
  );
}
