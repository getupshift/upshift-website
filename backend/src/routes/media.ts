import { Hono } from "hono";
import crypto from "node:crypto";
import path from "node:path";
import { MEDIA_ASSET_TYPES, UPLOAD_RULES, type MediaAssetType } from "../../../shared/constants.js";
import { mediaUpdateSchema } from "../../../shared/schemas/index.js";
import { getAdminClient } from "../lib/supabase.js";
import { buildMeta, fail, ok, parsePagination, zodFieldErrors } from "../lib/http.js";
import { getClientIp, sanitizeFileName, verifyFileMagicBytes } from "../lib/security.js";
import { logActivity } from "../lib/audit.js";
import { mapMediaAsset } from "../lib/mappers.js";
import { requireAuth, requirePermission } from "../middleware/auth.js";

export const mediaRoutes = new Hono();

mediaRoutes.use("*", requireAuth);

mediaRoutes.get("/", requirePermission("media.read"), async (c) => {
  const db = getAdminClient();
  const { page, pageSize, from, to } = parsePagination(c);
  const type = c.req.query("type")?.trim() || "";
  const folder = c.req.query("folder")?.trim() || "";
  const search = c.req.query("search")?.trim() || "";

  let query = db.from("media_assets").select("*", { count: "exact" });
  if (type && type !== "all") query = query.eq("asset_type", type);
  if (folder && folder !== "all") query = query.eq("folder", folder);
  if (search) {
    const safe = search.replace(/[%,()]/g, "");
    query = query.or(`title.ilike.%${safe}%,file_name.ilike.%${safe}%`);
  }

  const { data, count, error } = await query
    .order("created_at", { ascending: false })
    .range(from, to);

  if (error) return fail(c, 500, "DB_ERROR", "Failed to load media assets.");

  const assets = (data ?? []).map((r) => mapMediaAsset(r as Record<string, unknown>));

  // Issue short-lived signed URLs for private bucket previews
  const enriched = await Promise.all(
    assets.map(async (asset) => {
      if (asset.storageBucket === "media-private") {
        const { data: signed } = await db.storage
          .from("media-private")
          .createSignedUrl(asset.storagePath, 300);
        return { ...asset, signedUrl: signed?.signedUrl ?? null };
      }
      return asset;
    })
  );

  return ok(c, enriched, 200, buildMeta(page, pageSize, count ?? 0));
});

mediaRoutes.post("/upload", requirePermission("media.write"), async (c) => {
  const auth = c.get("auth");
  const form = await c.req.formData().catch(() => null);
  if (!form) return fail(c, 400, "INVALID_FORM", "Expected multipart/form-data upload.");

  const file = form.get("file");
  if (!(file instanceof File)) {
    return fail(c, 400, "FILE_MISSING", "Select a file to upload.");
  }

  const assetTypeRaw = String(form.get("assetType") || "document");
  if (!MEDIA_ASSET_TYPES.includes(assetTypeRaw as MediaAssetType)) {
    return fail(c, 400, "INVALID_TYPE", "Unsupported asset type.");
  }
  const assetType = assetTypeRaw as MediaAssetType;
  const rules = UPLOAD_RULES[assetType];

  if (file.size <= 0) return fail(c, 400, "EMPTY_FILE", "Uploaded file is empty.");
  if (file.size > rules.maxBytes) {
    return fail(
      c,
      400,
      "FILE_TOO_LARGE",
      `File exceeds maximum size of ${Math.round(rules.maxBytes / (1024 * 1024))} MB for ${assetType} uploads.`
    );
  }

  const safeName = sanitizeFileName(file.name);
  const ext = path.extname(safeName).toLowerCase();
  if (!rules.extensions.includes(ext) || !rules.mimeTypes.includes(file.type)) {
    return fail(
      c,
      400,
      "UNSUPPORTED_FORMAT",
      `Allowed formats for ${assetType}: ${rules.extensions.join(", ")}.`
    );
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  if (!verifyFileMagicBytes(bytes, file.type)) {
    return fail(
      c,
      400,
      "INVALID_FILE_SIGNATURE",
      "File contents do not match the declared file type."
    );
  }

  const folder = sanitizeFileName(String(form.get("folder") || "general")).toLowerCase() || "general";
  const title = String(form.get("title") || path.basename(safeName, ext)).trim().slice(0, 180) || safeName;
  const altText = String(form.get("altText") || "").trim().slice(0, 300) || null;
  const projectIdRaw = String(form.get("projectId") || "").trim();
  const projectId = projectIdRaw && /^[0-9a-f-]{36}$/i.test(projectIdRaw) ? projectIdRaw : null;

  const isPublic =
    String(form.get("isPublic") || "false") === "true" &&
    (assetType === "image" || assetType === "logo");
  const bucket = isPublic ? "media-public" : "media-private";
  const storagePath = `${folder}/${Date.now()}-${crypto.randomBytes(4).toString("hex")}-${safeName}`;

  const db = getAdminClient();
  const { error: uploadErr } = await db.storage
    .from(bucket)
    .upload(storagePath, bytes, { contentType: file.type, upsert: false });

  if (uploadErr) {
    return fail(c, 500, "STORAGE_UPLOAD_FAILED", "Could not store file in Supabase Storage.");
  }

  let publicUrl: string | null = null;
  if (bucket === "media-public") {
    const { data: pub } = db.storage.from(bucket).getPublicUrl(storagePath);
    publicUrl = pub.publicUrl;
  }

  const { data: row, error: dbErr } = await db
    .from("media_assets")
    .insert({
      title,
      file_name: safeName,
      storage_bucket: bucket,
      storage_path: storagePath,
      public_url: publicUrl,
      mime_type: file.type,
      asset_type: assetType,
      size_bytes: file.size,
      folder,
      alt_text: altText,
      project_id: projectId,
      uploaded_by: auth.user.id,
    })
    .select("*")
    .single();

  if (dbErr || !row) {
    await db.storage.from(bucket).remove([storagePath]);
    return fail(c, 500, "DB_ERROR", "File uploaded but failed to save metadata.");
  }

  const asset = mapMediaAsset(row as Record<string, unknown>);
  let signedUrl: string | null = null;
  if (bucket === "media-private") {
    const { data: signed } = await db.storage.from(bucket).createSignedUrl(storagePath, 300);
    signedUrl = signed?.signedUrl ?? null;
  }

  await logActivity({
    actorId: auth.user.id,
    action: "media.uploaded",
    entityType: "media_asset",
    entityId: asset.id,
    summary: `Uploaded ${assetType}: ${title} (${(file.size / 1024).toFixed(1)} KB).`,
    ip: getClientIp(c.req.raw.headers),
  });

  return ok(c, { ...asset, signedUrl }, 201);
});

mediaRoutes.patch("/:id", requirePermission("media.write"), async (c) => {
  const id = c.req.param("id");
  const body = await c.req.json().catch(() => null);
  const parsed = mediaUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return fail(c, 400, "VALIDATION_ERROR", "Invalid metadata update.", zodFieldErrors(parsed.error.issues));
  }
  const patch: Record<string, unknown> = {};
  if (parsed.data.title !== undefined) patch.title = parsed.data.title;
  if (parsed.data.folder !== undefined) patch.folder = sanitizeFileName(parsed.data.folder).toLowerCase();
  if (parsed.data.altText !== undefined) patch.alt_text = parsed.data.altText;

  const db = getAdminClient();
  const { data, error } = await db
    .from("media_assets")
    .update(patch)
    .eq("id", id)
    .select("*")
    .maybeSingle();
  if (error || !data) return fail(c, 404, "NOT_FOUND", "Asset not found.");
  return ok(c, mapMediaAsset(data as Record<string, unknown>));
});

mediaRoutes.delete("/:id", requirePermission("media.delete"), async (c) => {
  const auth = c.get("auth");
  const id = c.req.param("id");
  const db = getAdminClient();
  const { data: asset } = await db
    .from("media_assets")
    .select("title, storage_bucket, storage_path")
    .eq("id", id)
    .maybeSingle();
  if (!asset) return fail(c, 404, "NOT_FOUND", "Asset not found.");

  await db.storage.from(String(asset.storage_bucket)).remove([String(asset.storage_path)]);
  await db.from("media_assets").delete().eq("id", id);

  await logActivity({
    actorId: auth.user.id,
    action: "media.deleted",
    entityType: "media_asset",
    entityId: id,
    summary: `Deleted media asset: ${asset.title}.`,
    ip: getClientIp(c.req.raw.headers),
  });

  return ok(c, { deleted: true });
});
