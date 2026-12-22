import { Hono } from "hono";
import crypto from "node:crypto";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import {
  createVideoProjectSchema,
  createVideoSceneSchema,
  exportVideoRequestSchema,
  generateSceneRequestSchema,
  generateScriptRequestSchema,
  updateVideoProjectSchema,
  updateVideoSceneSchema,
} from "../../../shared/schemas/index.js";
import { env } from "../config/env.js";
import { getAdminClient } from "../lib/supabase.js";
import { fail, ok, zodFieldErrors } from "../lib/http.js";
import { getClientIp } from "../lib/security.js";
import { logActivity, notifyRoles } from "../lib/audit.js";
import { mapVideoProject, mapVideoScene } from "../lib/mappers.js";
import { requireAuth, requirePermission } from "../middleware/auth.js";
import {
  checkVideoProviders,
  detectFfmpeg,
  generateAdScript,
  getLlmProviderInfo,
  triggerHfSpaceSceneGeneration,
} from "../providers/video.js";

const execFileAsync = promisify(execFile);
let ffmpegBusy = false; // Single concurrent job cap to protect 8GB RAM

export const videoRoutes = new Hono();

videoRoutes.use("*", requireAuth);

videoRoutes.get("/providers", requirePermission("video.read"), async (c) => {
  const [providers, ffmpeg] = await Promise.all([checkVideoProviders(), detectFfmpeg()]);
  return ok(c, {
    providers,
    ffmpegAvailable: ffmpeg.available,
    ffmpegVersion: ffmpeg.version ?? null,
    llmProvider: getLlmProviderInfo(),
    queueBusy: ffmpegBusy,
  });
});

videoRoutes.get("/projects", requirePermission("video.read"), async (c) => {
  const db = getAdminClient();
  const { data, error } = await db
    .from("video_projects")
    .select("*, linked_project:projects(name), video_scenes(*)")
    .order("created_at", { ascending: false });
  if (error) return fail(c, 500, "DB_ERROR", "Failed to load video projects.");
  return ok(c, (data ?? []).map((r) => mapVideoProject(r as Record<string, unknown>)));
});

videoRoutes.get("/projects/:id", requirePermission("video.read"), async (c) => {
  const db = getAdminClient();
  const id = c.req.param("id");
  const { data, error } = await db
    .from("video_projects")
    .select("*, linked_project:projects(name), video_scenes(*)")
    .eq("id", id)
    .maybeSingle();
  if (error || !data) return fail(c, 404, "NOT_FOUND", "Video project not found.");

  const project = mapVideoProject(data as Record<string, unknown>);

  // Resolve short-lived signed URLs for scene clips and export
  if (project.scenes) {
    const clipIds = project.scenes.map((s) => s.clipAssetId).filter((v): v is string => Boolean(v));
    if (project.exportAssetId) clipIds.push(project.exportAssetId);

    if (clipIds.length > 0) {
      const { data: assets } = await db
        .from("media_assets")
        .select("id, storage_bucket, storage_path, public_url")
        .in("id", clipIds);
      const urlMap = new Map<string, string>();
      for (const a of assets ?? []) {
        if (a.storage_bucket === "media-public" && a.public_url) {
          urlMap.set(String(a.id), String(a.public_url));
        } else {
          const { data: s } = await db.storage
            .from(String(a.storage_bucket))
            .createSignedUrl(String(a.storage_path), 600);
          if (s?.signedUrl) urlMap.set(String(a.id), s.signedUrl);
        }
      }
      project.scenes = project.scenes.map((sc) => ({
        ...sc,
        clipUrl: sc.clipAssetId ? urlMap.get(sc.clipAssetId) ?? null : null,
      }));
      if (project.exportAssetId) {
        project.exportUrl = urlMap.get(project.exportAssetId) ?? null;
      }
    }
  }

  return ok(c, project);
});

videoRoutes.post("/projects", requirePermission("video.write"), async (c) => {
  const auth = c.get("auth");
  const body = await c.req.json().catch(() => null);
  const parsed = createVideoProjectSchema.safeParse(body);
  if (!parsed.success) {
    return fail(c, 400, "VALIDATION_ERROR", "Review video brief fields.", zodFieldErrors(parsed.error.issues));
  }
  const d = parsed.data;
  const db = getAdminClient();
  const { data, error } = await db
    .from("video_projects")
    .insert({
      title: d.title,
      brand_name: d.brandName,
      product_service: d.productService,
      description: d.description,
      target_audience: d.targetAudience || null,
      platform: d.platform || null,
      objective: d.objective || null,
      aspect_ratio: d.aspectRatio,
      visual_style: d.visualStyle,
      linked_project_id: d.linkedProjectId ?? null,
      created_by: auth.user.id,
    })
    .select("*, linked_project:projects(name), video_scenes(*)")
    .single();
  if (error || !data) return fail(c, 500, "DB_ERROR", "Could not create video project.");

  await logActivity({
    actorId: auth.user.id,
    action: "video.created",
    entityType: "video_project",
    entityId: data.id,
    summary: `Created AI Video Studio project: ${d.title}.`,
    ip: getClientIp(c.req.raw.headers),
  });
  return ok(c, mapVideoProject(data as Record<string, unknown>), 201);
});

videoRoutes.patch("/projects/:id", requirePermission("video.write"), async (c) => {
  const id = c.req.param("id");
  const body = await c.req.json().catch(() => null);
  const parsed = updateVideoProjectSchema.safeParse(body);
  if (!parsed.success) {
    return fail(c, 400, "VALIDATION_ERROR", "Review video project fields.", zodFieldErrors(parsed.error.issues));
  }
  const d = parsed.data;
  const patch: Record<string, unknown> = {};
  if (d.title !== undefined) patch.title = d.title;
  if (d.brandName !== undefined) patch.brand_name = d.brandName;
  if (d.productService !== undefined) patch.product_service = d.productService;
  if (d.description !== undefined) patch.description = d.description;
  if (d.targetAudience !== undefined) patch.target_audience = d.targetAudience || null;
  if (d.platform !== undefined) patch.platform = d.platform || null;
  if (d.objective !== undefined) patch.objective = d.objective || null;
  if (d.aspectRatio !== undefined) patch.aspect_ratio = d.aspectRatio;
  if (d.visualStyle !== undefined) patch.visual_style = d.visualStyle;
  if (d.scriptData !== undefined) patch.script_data = d.scriptData;
  if (d.scriptApproved !== undefined) patch.script_approved = d.scriptApproved;
  if (d.audioConfig !== undefined) patch.audio_config = d.audioConfig;
  if (d.logoAssetId !== undefined) patch.logo_asset_id = d.logoAssetId;
  if (d.thumbnailAssetId !== undefined) patch.thumbnail_asset_id = d.thumbnailAssetId;
  if (d.linkedProjectId !== undefined) patch.linked_project_id = d.linkedProjectId;

  const db = getAdminClient();
  const { data, error } = await db
    .from("video_projects")
    .update(patch)
    .eq("id", id)
    .select("*, linked_project:projects(name), video_scenes(*)")
    .maybeSingle();
  if (error || !data) return fail(c, 404, "NOT_FOUND", "Video project not found.");
  return ok(c, mapVideoProject(data as Record<string, unknown>));
});

videoRoutes.delete("/projects/:id", requirePermission("video.delete"), async (c) => {
  const db = getAdminClient();
  await db.from("video_projects").delete().eq("id", c.req.param("id"));
  return ok(c, { deleted: true });
});

// ─── STEP 3: AI Scriptwriter ───
videoRoutes.post("/projects/:id/script", requirePermission("video.write"), async (c) => {
  const id = c.req.param("id");
  const body = await c.req.json().catch(() => ({}));
  const parsed = generateScriptRequestSchema.safeParse(body);
  if (!parsed.success) {
    return fail(c, 400, "VALIDATION_ERROR", "Invalid script options.", zodFieldErrors(parsed.error.issues));
  }

  const db = getAdminClient();
  const { data: vp } = await db.from("video_projects").select("*").eq("id", id).maybeSingle();
  if (!vp) return fail(c, 404, "NOT_FOUND", "Video project not found.");

  const result = await generateAdScript({
    brandName: String(vp.brand_name),
    productService: String(vp.product_service),
    description: String(vp.description),
    targetAudience: vp.target_audience ? String(vp.target_audience) : null,
    platform: vp.platform ? String(vp.platform) : null,
    objective: vp.objective ? String(vp.objective) : null,
    aspectRatio: String(vp.aspect_ratio),
    visualStyle: String(vp.visual_style),
    tone: parsed.data.tone,
    durationSec: parsed.data.durationSec,
    sceneCount: parsed.data.sceneCount,
  });

  if (!result.ok) {
    return fail(c, result.code === "LLM_NOT_CONFIGURED" ? 503 : 502, result.code, result.message);
  }

  await db
    .from("video_projects")
    .update({ script_data: result.data, script_approved: false })
    .eq("id", id);

  // Replace draft scenes only if none have uploaded clips yet
  const { data: existingScenes } = await db
    .from("video_scenes")
    .select("id, clip_asset_id")
    .eq("video_project_id", id);
  const hasClips = (existingScenes ?? []).some((s) => Boolean(s.clip_asset_id));

  if (!hasClips && result.data.sceneBreakdown.length > 0) {
    await db.from("video_scenes").delete().eq("video_project_id", id);
    await db.from("video_scenes").insert(
      result.data.sceneBreakdown.map((sc, idx) => ({
        video_project_id: id,
        scene_order: sc.sceneOrder || idx + 1,
        title: sc.title,
        duration_sec: sc.durationSec,
        visual_prompt: sc.visualPrompt || `${vp.brand_name} ${vp.visual_style} scene ${idx + 1}`,
        voiceover_line: sc.voiceoverLine || null,
        caption_text: sc.captionText || null,
        provider_id: "manual_upload",
        generation_status: "pending",
      }))
    );
  }

  return ok(c, result.data);
});

// ─── Scenes CRUD ───
videoRoutes.post("/projects/:id/scenes", requirePermission("video.write"), async (c) => {
  const id = c.req.param("id");
  const body = await c.req.json().catch(() => null);
  const parsed = createVideoSceneSchema.safeParse(body);
  if (!parsed.success) {
    return fail(c, 400, "VALIDATION_ERROR", "Review scene fields.", zodFieldErrors(parsed.error.issues));
  }
  const d = parsed.data;
  const db = getAdminClient();
  const { data, error } = await db
    .from("video_scenes")
    .insert({
      video_project_id: id,
      scene_order: d.sceneOrder,
      title: d.title,
      duration_sec: d.durationSec,
      visual_prompt: d.visualPrompt,
      voiceover_line: d.voiceoverLine || null,
      caption_text: d.captionText || null,
      provider_id: d.providerId || "manual_upload",
      clip_asset_id: d.clipAssetId ?? null,
      generation_status: d.clipAssetId ? "completed" : "pending",
    })
    .select("*")
    .single();
  if (error || !data) return fail(c, 500, "DB_ERROR", "Failed to add scene.");
  return ok(c, mapVideoScene(data as Record<string, unknown>), 201);
});

videoRoutes.patch("/projects/:id/scenes/:sceneId", requirePermission("video.write"), async (c) => {
  const projectId = c.req.param("id");
  const sceneId = c.req.param("sceneId");
  const body = await c.req.json().catch(() => null);
  const parsed = updateVideoSceneSchema.safeParse(body);
  if (!parsed.success) {
    return fail(c, 400, "VALIDATION_ERROR", "Invalid scene update.", zodFieldErrors(parsed.error.issues));
  }
  const d = parsed.data;
  const patch: Record<string, unknown> = {};
  if (d.sceneOrder !== undefined) patch.scene_order = d.sceneOrder;
  if (d.title !== undefined) patch.title = d.title;
  if (d.durationSec !== undefined) patch.duration_sec = d.durationSec;
  if (d.visualPrompt !== undefined) patch.visual_prompt = d.visualPrompt;
  if (d.voiceoverLine !== undefined) patch.voiceover_line = d.voiceoverLine || null;
  if (d.captionText !== undefined) patch.caption_text = d.captionText || null;
  if (d.providerId !== undefined) patch.provider_id = d.providerId;
  if (d.clipAssetId !== undefined) {
    patch.clip_asset_id = d.clipAssetId;
    if (d.clipAssetId) {
      patch.generation_status = "completed";
      patch.error_message = null;
    }
  }
  if (d.generationStatus !== undefined) patch.generation_status = d.generationStatus;
  if (d.errorMessage !== undefined) patch.error_message = d.errorMessage;

  const db = getAdminClient();
  const { data, error } = await db
    .from("video_scenes")
    .update(patch)
    .eq("id", sceneId)
    .eq("video_project_id", projectId)
    .select("*")
    .maybeSingle();
  if (error || !data) return fail(c, 404, "NOT_FOUND", "Scene not found.");
  return ok(c, mapVideoScene(data as Record<string, unknown>));
});

videoRoutes.delete("/projects/:id/scenes/:sceneId", requirePermission("video.write"), async (c) => {
  const db = getAdminClient();
  await db
    .from("video_scenes")
    .delete()
    .eq("id", c.req.param("sceneId"))
    .eq("video_project_id", c.req.param("id"));
  return ok(c, { deleted: true });
});

// ─── STEP 4: Generate Scene (Honest Provider Adapter) ───
videoRoutes.post("/projects/:id/scenes/:sceneId/generate", requirePermission("video.write"), async (c) => {
  const auth = c.get("auth");
  const projectId = c.req.param("id");
  const sceneId = c.req.param("sceneId");
  const body = await c.req.json().catch(() => null);
  const parsed = generateSceneRequestSchema.safeParse(body);
  if (!parsed.success) {
    return fail(c, 400, "VALIDATION_ERROR", "Select a generation provider.", zodFieldErrors(parsed.error.issues));
  }

  const db = getAdminClient();
  const [projRes, sceneRes] = await Promise.all([
    db.from("video_projects").select("*").eq("id", projectId).maybeSingle(),
    db.from("video_scenes").select("*").eq("id", sceneId).eq("video_project_id", projectId).maybeSingle(),
  ]);
  if (!projRes.data || !sceneRes.data) return fail(c, 404, "NOT_FOUND", "Video project or scene not found.");

  if (parsed.data.providerId === "manual_upload") {
    return ok(c, {
      status: "pending",
      message: "Upload a video clip directly for this scene using the scene Upload button.",
    });
  }

  const result = await triggerHfSpaceSceneGeneration({
    prompt: String(sceneRes.data.visual_prompt),
    durationSec: Number(sceneRes.data.duration_sec ?? 4),
    aspectRatio: String(projRes.data.aspect_ratio),
  });

  if (!result.ok) {
    await db
      .from("video_scenes")
      .update({
        generation_status: "failed",
        provider_id: parsed.data.providerId,
        error_message: result.message,
        retry_count: Number(sceneRes.data.retry_count ?? 0) + 1,
      })
      .eq("id", sceneId);
    await db.from("video_projects").update({ generation_status: "failed" }).eq("id", projectId);
    await notifyRoles({
      roleSlugs: ["super_admin", "admin"],
      type: "video_failed",
      title: `Video generation failed: ${projRes.data.title}`,
      body: result.message,
      link: `/video-studio/${projectId}`,
    });
    return fail(c, 502, result.code, result.message);
  }

  const { data: updated } = await db
    .from("video_scenes")
    .update({
      generation_status: result.status,
      provider_id: parsed.data.providerId,
      provider_job_id: result.jobId,
      error_message: null,
    })
    .eq("id", sceneId)
    .select("*")
    .single();
  await db.from("video_projects").update({ generation_status: "queued" }).eq("id", projectId);

  await logActivity({
    actorId: auth.user.id,
    action: "video.scene_queued",
    entityType: "video_project",
    entityId: projectId,
    summary: `Queued scene "${sceneRes.data.title}" on ${parsed.data.providerId}.`,
    ip: getClientIp(c.req.raw.headers),
  });

  return ok(c, { scene: mapVideoScene(updated as Record<string, unknown>), message: result.message });
});

// ─── STEP 5: Server-Side FFmpeg Assembly (Safe single-job mutex) ───
videoRoutes.post("/projects/:id/assemble", requirePermission("video.write"), async (c) => {
  const auth = c.get("auth");
  const projectId = c.req.param("id");
  const body = await c.req.json().catch(() => ({}));
  const parsed = exportVideoRequestSchema.safeParse(body);
  if (!parsed.success) {
    return fail(c, 400, "VALIDATION_ERROR", "Invalid export options.", zodFieldErrors(parsed.error.issues));
  }

  const ffmpeg = await detectFfmpeg();
  if (!ffmpeg.available) {
    return fail(
      c,
      503,
      "FFMPEG_MISSING",
      "FFmpeg is not installed on this server yet. Install free via `winget install Gyan.FFmpeg` for MP4 export, or use the browser WebM preview export."
    );
  }
  if (ffmpegBusy) {
    return fail(c, 429, "ASSEMBLER_BUSY", "Another video export is running. Please wait (capped at 1 job for 8GB RAM safety).");
  }

  const db = getAdminClient();
  const { data: vp } = await db
    .from("video_projects")
    .select("*, video_scenes(*)")
    .eq("id", projectId)
    .maybeSingle();
  if (!vp) return fail(c, 404, "NOT_FOUND", "Video project not found.");

  const scenes = ((vp.video_scenes ?? []) as Array<Record<string, unknown>>)
    .sort((a, b) => Number(a.scene_order) - Number(b.scene_order))
    .filter((s) => Boolean(s.clip_asset_id));
  if (scenes.length === 0) {
    return fail(c, 400, "NO_CLIPS", "Upload or generate at least one scene clip before exporting.");
  }

  ffmpegBusy = true;
  const workDir = await fs.mkdtemp(path.join(os.tmpdir(), "upshift-video-"));
  await db.from("video_projects").update({ export_status: "assembling" }).eq("id", projectId);

  try {
    const clipAssetIds = scenes.map((s) => String(s.clip_asset_id));
    const { data: assets } = await db
      .from("media_assets")
      .select("id, storage_bucket, storage_path, file_name")
      .in("id", clipAssetIds);
    const assetMap = new Map((assets ?? []).map((a) => [String(a.id), a]));

    const concatLines: string[] = [];
    for (let i = 0; i < scenes.length; i += 1) {
      const asset = assetMap.get(String(scenes[i].clip_asset_id));
      if (!asset) continue;
      const { data: blob, error } = await db.storage
        .from(String(asset.storage_bucket))
        .download(String(asset.storage_path));
      if (error || !blob) throw new Error(`Failed to download scene clip ${i + 1}`);
      const ext = path.extname(String(asset.file_name)) || ".mp4";
      const filePath = path.join(workDir, `scene-${i}${ext}`);
      await fs.writeFile(filePath, Buffer.from(await blob.arrayBuffer()));
      concatLines.push(`file '${filePath.replaceAll("'", "'\\''")}'`);
    }

    if (concatLines.length === 0) throw new Error("No downloadable scene clips found.");
    const listFile = path.join(workDir, "concat.txt");
    await fs.writeFile(listFile, concatLines.join("\n"), "utf8");

    const outPath = path.join(workDir, "export.mp4");
    await execFileAsync(
      env.ffmpegPath,
      [
        "-y",
        "-f", "concat",
        "-safe", "0",
        "-i", listFile,
        "-c:v", "libx264",
        "-preset", "veryfast",
        "-pix_fmt", "yuv420p",
        "-c:a", "aac",
        "-movflags", "+faststart",
        outPath,
      ],
      { timeout: 120_000 }
    );

    const outBytes = await fs.readFile(outPath);
    const storagePath = `video-exports/${projectId}-${Date.now()}-${crypto.randomBytes(3).toString("hex")}.mp4`;
    const { error: upErr } = await db.storage
      .from("media-private")
      .upload(storagePath, outBytes, { contentType: "video/mp4", upsert: false });
    if (upErr) throw new Error("Failed to upload assembled export.");

    const { data: assetRow } = await db
      .from("media_assets")
      .insert({
        title: `${vp.title} — Export`,
        file_name: `${String(vp.title).toLowerCase().replace(/[^a-z0-9]+/g, "-")}.mp4`,
        storage_bucket: "media-private",
        storage_path: storagePath,
        mime_type: "video/mp4",
        asset_type: "video",
        size_bytes: outBytes.byteLength,
        folder: "video-exports",
        project_id: vp.linked_project_id ?? null,
        uploaded_by: auth.user.id,
      })
      .select("*")
      .single();

    await db
      .from("video_projects")
      .update({
        export_asset_id: assetRow?.id ?? null,
        export_status: "exported",
        generation_status: "ready",
      })
      .eq("id", projectId);

    const { data: signed } = await db.storage
      .from("media-private")
      .createSignedUrl(storagePath, 600);

    await logActivity({
      actorId: auth.user.id,
      action: "video.exported",
      entityType: "video_project",
      entityId: projectId,
      summary: `Assembled and exported MP4 for ${vp.title}.`,
      ip: getClientIp(c.req.raw.headers),
    });

    return ok(c, { exportAssetId: assetRow?.id ?? null, exportUrl: signed?.signedUrl ?? null });
  } catch (err) {
    await db.from("video_projects").update({ export_status: "failed" }).eq("id", projectId);
    const msg = err instanceof Error ? err.message : "FFmpeg assembly failed.";
    return fail(c, 500, "ASSEMBLY_FAILED", msg);
  } finally {
    ffmpegBusy = false;
    await fs.rm(workDir, { recursive: true, force: true }).catch(() => {});
  }
});
