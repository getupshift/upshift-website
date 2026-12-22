import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { env } from "../config/env.js";
import type { VideoProviderStatus, VideoScriptData } from "../../../shared/types/index.js";

const execFileAsync = promisify(execFile);

let ffmpegCache: { checkedAt: number; available: boolean; version?: string } | null = null;

export async function detectFfmpeg(): Promise<{ available: boolean; version?: string }> {
  const now = Date.now();
  if (ffmpegCache && now - ffmpegCache.checkedAt < 60_000) {
    return { available: ffmpegCache.available, version: ffmpegCache.version };
  }
  try {
    const { stdout } = await execFileAsync(env.ffmpegPath, ["-version"], { timeout: 4000 });
    const firstLine = stdout.split(/\r?\n/)[0] ?? "ffmpeg";
    ffmpegCache = { checkedAt: now, available: true, version: firstLine.trim() };
    return { available: true, version: firstLine.trim() };
  } catch {
    ffmpegCache = { checkedAt: now, available: false };
    return { available: false };
  }
}

export function getLlmProviderInfo(): { id: string; configured: boolean; label: string } {
  switch (env.llmProvider) {
    case "gemini":
      return {
        id: "gemini",
        configured: Boolean(env.geminiApiKey),
        label: "Google Gemini API (Free Tier Key)",
      };
    case "groq":
      return {
        id: "groq",
        configured: Boolean(env.groqApiKey),
        label: "Groq Cloud API (Free Tier Key)",
      };
    case "huggingface":
      return {
        id: "huggingface",
        configured: Boolean(env.hfToken),
        label: "Hugging Face Inference (Free Token)",
      };
    default:
      return {
        id: "none",
        configured: false,
        label: "Manual Script Authoring (No LLM key configured)",
      };
  }
}

export async function checkVideoProviders(): Promise<VideoProviderStatus[]> {
  const checkedAt = new Date().toISOString();
  const ffmpeg = await detectFfmpeg();
  const providers: VideoProviderStatus[] = [
    {
      id: "manual_upload",
      name: "Manual Scene Upload",
      kind: "manual",
      availability: "available",
      message: "Always ready. Upload MP4/WebM/MOV clips generated anywhere or filmed directly.",
      isFree: true,
      checkedAt,
    },
    {
      id: "ffmpeg_local",
      name: "Server FFmpeg Assembler",
      kind: "ffmpeg",
      availability: ffmpeg.available ? "available" : "unavailable",
      message: ffmpeg.available
        ? `Detected ${ffmpeg.version}. Supports single-job MP4 stitching, audio mix, logo overlay & captions.`
        : "FFmpeg is not installed on this server. Install free via `winget install Gyan.FFmpeg` (browser WebM fallback remains available).",
      isFree: true,
      checkedAt,
    },
  ];

  if (!env.hfVideoSpaceId) {
    providers.push({
      id: "huggingface_space",
      name: "Hugging Face Space (Not Configured)",
      kind: "huggingface_space",
      availability: "not_configured",
      message:
        "No Space configured. Set HF_VIDEO_SPACE_ID (and optional HF_TOKEN) in backend/.env for a verified Gradio API Space.",
      isFree: true,
      checkedAt,
    });
  } else {
    try {
      const headers: Record<string, string> = {};
      if (env.hfToken) headers.Authorization = `Bearer ${env.hfToken}`;
      const res = await fetch(
        `https://huggingface.co/api/spaces/${encodeURIComponent(env.hfVideoSpaceId).replace(/%2F/gi, "/")}`,
        { headers, signal: AbortSignal.timeout(5000) }
      );
      if (res.status === 429) {
        providers.push({
          id: `hf_space:${env.hfVideoSpaceId}`,
          name: env.hfVideoSpaceName,
          kind: "huggingface_space",
          availability: "rate_limited",
          message: "Hugging Face API rate limit reached. Retry later or upload scenes manually.",
          isFree: true,
          checkedAt,
        });
      } else if (res.status === 401 || res.status === 403) {
        providers.push({
          id: `hf_space:${env.hfVideoSpaceId}`,
          name: env.hfVideoSpaceName,
          kind: "huggingface_space",
          availability: "requires_token",
          message: "This Space requires a valid free HF_TOKEN in backend/.env.",
          isFree: true,
          checkedAt,
        });
      } else if (!res.ok) {
        providers.push({
          id: `hf_space:${env.hfVideoSpaceId}`,
          name: env.hfVideoSpaceName,
          kind: "huggingface_space",
          availability: "unavailable",
          message: `Space lookup returned HTTP ${res.status}. Verify HF_VIDEO_SPACE_ID.`,
          isFree: true,
          checkedAt,
        });
      } else {
        const meta = (await res.json()) as {
          runtime?: { stage?: string; hardware?: { current?: string } };
          private?: boolean;
        };
        const stage = meta.runtime?.stage ?? "UNKNOWN";
        const isRunning = stage === "RUNNING";
        providers.push({
          id: `hf_space:${env.hfVideoSpaceId}`,
          name: env.hfVideoSpaceName,
          kind: "huggingface_space",
          availability: isRunning ? "available" : "sleeping",
          message: isRunning
            ? `Space runtime is RUNNING. Note: Gradio API schema changes may require manual upload fallback.`
            : `Space runtime stage is ${stage}. Cold starts or paused free Spaces cannot guarantee instant jobs.`,
          isFree: true,
          checkedAt,
        });
      }
    } catch {
      providers.push({
        id: `hf_space:${env.hfVideoSpaceId}`,
        name: env.hfVideoSpaceName,
        kind: "huggingface_space",
        availability: "unavailable",
        message: "Could not reach Hugging Face API from this server.",
        isFree: true,
        checkedAt,
      });
    }
  }

  return providers;
}

export async function generateAdScript(params: {
  brandName: string;
  productService: string;
  description: string;
  targetAudience: string | null;
  platform: string | null;
  objective: string | null;
  aspectRatio: string;
  visualStyle: string;
  tone?: string;
  durationSec: number;
  sceneCount: number;
}): Promise<{ ok: true; data: VideoScriptData } | { ok: false; code: string; message: string }> {
  const provider = getLlmProviderInfo();
  if (!provider.configured) {
    return {
      ok: false,
      code: "LLM_NOT_CONFIGURED",
      message:
        "No free-tier LLM API key is configured in backend/.env. Set LLM_PROVIDER (gemini, groq, or huggingface) and its API key, or write/edit the script manually below.",
    };
  }

  const perScene = Math.max(2, Math.round(params.durationSec / params.sceneCount));
  const prompt = [
    `You are an advertising creative director. Return ONLY valid JSON (no markdown fences) matching this exact schema:`,
    `{`,
    `  "hooks": ["3 punchy opening hooks"],`,
    `  "selectedHook": "best hook",`,
    `  "adScript": "complete ad script",`,
    `  "voiceoverScript": "clean narration script",`,
    `  "captions": ["short on-screen caption lines"],`,
    `  "cta": "clear call to action",`,
    `  "sceneBreakdown": [{ "sceneOrder": 1, "title": "Hook", "durationSec": ${perScene}, "visualPrompt": "detailed prompt", "voiceoverLine": "line", "captionText": "caption" }]`,
    `}`,
    `Create exactly ${params.sceneCount} scenes totaling ~${params.durationSec}s.`,
    `Brand: ${params.brandName}`,
    `Product/Service: ${params.productService}`,
    `Brief: ${params.description}`,
    `Audience: ${params.targetAudience || "General business buyers"}`,
    `Platform: ${params.platform || "Social video"}`,
    `Objective: ${params.objective || "Lead Generation"}`,
    `Aspect ratio: ${params.aspectRatio}, Style: ${params.visualStyle}, Tone: ${params.tone || "Confident, modern, minimal"}.`,
    `Never invent fake statistics, fake testimonials, or misleading claims.`,
  ].join("\n");

  let rawText = "";
  try {
    if (provider.id === "gemini") {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(env.geminiApiKey)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { responseMimeType: "application/json", temperature: 0.7 },
          }),
          signal: AbortSignal.timeout(25_000),
        }
      );
      if (!res.ok) {
        return { ok: false, code: "PROVIDER_ERROR", message: `Gemini API returned HTTP ${res.status}.` };
      }
      const json = (await res.json()) as {
        candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
      };
      rawText = json.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
    } else if (provider.id === "groq") {
      const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${env.groqApiKey}`,
        },
        body: JSON.stringify({
          model: "llama-3.3-70b-versatile",
          messages: [{ role: "user", content: prompt }],
          response_format: { type: "json_object" },
          temperature: 0.7,
        }),
        signal: AbortSignal.timeout(25_000),
      });
      if (!res.ok) {
        return { ok: false, code: "PROVIDER_ERROR", message: `Groq API returned HTTP ${res.status}.` };
      }
      const json = (await res.json()) as {
        choices?: Array<{ message?: { content?: string } }>;
      };
      rawText = json.choices?.[0]?.message?.content ?? "";
    } else if (provider.id === "huggingface") {
      const res = await fetch("https://router.huggingface.co/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${env.hfToken}`,
        },
        body: JSON.stringify({
          model: "meta-llama/Llama-3.1-8B-Instruct",
          messages: [{ role: "user", content: prompt }],
          temperature: 0.7,
        }),
        signal: AbortSignal.timeout(30_000),
      });
      if (!res.ok) {
        return { ok: false, code: "PROVIDER_ERROR", message: `Hugging Face API returned HTTP ${res.status}.` };
      }
      const json = (await res.json()) as {
        choices?: Array<{ message?: { content?: string } }>;
      };
      rawText = json.choices?.[0]?.message?.content ?? "";
    }
  } catch {
    return {
      ok: false,
      code: "PROVIDER_UNREACHABLE",
      message: `Failed to reach ${provider.label}. Check network connectivity and API key.`,
    };
  }

  try {
    const cleaned = rawText.replace(/^```json\s*/i, "").replace(/```$/i, "").trim();
    const parsed = JSON.parse(cleaned) as Partial<VideoScriptData>;
    const scenes = Array.isArray(parsed.sceneBreakdown) ? parsed.sceneBreakdown : [];
    return {
      ok: true,
      data: {
        hooks: Array.isArray(parsed.hooks) ? parsed.hooks.map(String) : [],
        selectedHook: typeof parsed.selectedHook === "string" ? parsed.selectedHook : undefined,
        adScript: String(parsed.adScript ?? ""),
        voiceoverScript: String(parsed.voiceoverScript ?? ""),
        captions: Array.isArray(parsed.captions) ? parsed.captions.map(String) : [],
        cta: String(parsed.cta ?? ""),
        sceneBreakdown: scenes.map((s, idx) => ({
          sceneOrder: Number(s.sceneOrder ?? idx + 1),
          title: String(s.title ?? `Scene ${idx + 1}`),
          durationSec: Math.max(1, Number(s.durationSec ?? perScene)),
          visualPrompt: String(s.visualPrompt ?? ""),
          voiceoverLine: String(s.voiceoverLine ?? ""),
          captionText: String(s.captionText ?? ""),
        })),
        providerUsed: provider.label,
        generatedAt: new Date().toISOString(),
      },
    };
  } catch {
    return {
      ok: false,
      code: "INVALID_AI_OUTPUT",
      message: "The provider returned non-JSON output. Try regenerating or edit the script manually.",
    };
  }
}

export async function triggerHfSpaceSceneGeneration(params: {
  prompt: string;
  durationSec: number;
  aspectRatio: string;
}): Promise<
  | { ok: true; jobId: string; status: "queued" | "processing"; message: string }
  | { ok: false; code: string; message: string }
> {
  if (!env.hfVideoSpaceId) {
    return {
      ok: false,
      code: "PROVIDER_NOT_CONFIGURED",
      message: "No Hugging Face Space is configured in backend/.env. Use Manual Scene Upload or configure HF_VIDEO_SPACE_ID.",
    };
  }

  const base = `https://${env.hfVideoSpaceId.replace("/", "-").toLowerCase()}.hf.space`;
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (env.hfToken) headers.Authorization = `Bearer ${env.hfToken}`;

  try {
    const res = await fetch(`${base}/gradio_api/call${env.hfVideoSpaceEndpoint}`, {
      method: "POST",
      headers,
      body: JSON.stringify({ data: [params.prompt, params.aspectRatio, params.durationSec] }),
      signal: AbortSignal.timeout(15_000),
    });

    if (res.status === 404) {
      return {
        ok: false,
        code: "API_NOT_EXPOSED",
        message:
          "This Space does not expose a compatible Gradio API endpoint at the configured path. Please upload the scene video manually.",
      };
    }
    if (res.status === 429) {
      return {
        ok: false,
        code: "RATE_LIMITED",
        message: "Free GPU quota or rate limit reached on the Hugging Face Space. Retry later or upload manually.",
      };
    }
    if (!res.ok) {
      return {
        ok: false,
        code: "SPACE_ERROR",
        message: `Hugging Face Space returned HTTP ${res.status}. The Space may be sleeping or use different parameters.`,
      };
    }
    const json = (await res.json()) as { event_id?: string };
    if (!json.event_id) {
      return {
        ok: false,
        code: "INVALID_RESPONSE",
        message: "Space did not return a Gradio queue event_id. Upload the scene clip manually instead.",
      };
    }
    return {
      ok: true,
      jobId: json.event_id,
      status: "queued",
      message: "Job submitted to Hugging Face Space queue.",
    };
  } catch {
    return {
      ok: false,
      code: "SPACE_UNREACHABLE",
      message: "Could not connect to the configured Hugging Face Space. Retry or upload the scene manually.",
    };
  }
}
