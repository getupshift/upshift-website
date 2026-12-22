import { useCallback, useEffect, useRef, useState } from "react";
import { FileText, Image as ImageIcon, Music, Search, Trash2, Upload, Video } from "lucide-react";
import { MEDIA_ASSET_TYPES, MEDIA_FOLDERS, type MediaAssetType } from "../../../../shared/constants.ts";
import type { MediaAsset, PaginationMeta } from "../../../../shared/types/index.ts";
import { api } from "../../services/api.ts";
import { useAuth } from "../../hooks/useAuth.tsx";
import { useToast } from "../../hooks/useToast.tsx";
import { Badge, ConfirmModal, EmptyState, LoadingBlock, Modal, PageHeader, Pagination } from "../../components/UI.tsx";
import { formatBytes, formatDate } from "../../utils/format.ts";

export function MediaPage() {
  const { can } = useAuth();
  const { notify } = useToast();
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [assets, setAssets] = useState<MediaAsset[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | undefined>();
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [typeFilter, setTypeFilter] = useState("all");
  const [folderFilter, setFolderFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [uploadType, setUploadType] = useState<MediaAssetType>("image");
  const [uploadFolder, setUploadFolder] = useState("general");
  const [uploadPublic, setUploadPublic] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState<MediaAsset | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<MediaAsset | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams({ page: String(page), pageSize: "24" });
      if (typeFilter !== "all") qs.set("type", typeFilter);
      if (folderFilter !== "all") qs.set("folder", folderFilter);
      if (search.trim()) qs.set("search", search.trim());
      const res = await api.get<MediaAsset[]>(`/media?${qs}`);
      setAssets(res.data);
      setMeta(res.meta);
    } catch (err) {
      notify(err instanceof Error ? err.message : "Failed to load media.", "error");
    } finally {
      setLoading(false);
    }
  }, [page, typeFilter, folderFilter, search, notify]);

  useEffect(() => {
    const t = window.setTimeout(() => void load(), 160);
    return () => window.clearTimeout(t);
  }, [load]);

  const handleUpload = async (file: File) => {
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("assetType", uploadType);
      fd.append("folder", uploadFolder);
      fd.append("isPublic", String(uploadPublic));
      await api.post("/media/upload", fd);
      notify("File uploaded securely to Supabase Storage.", "success");
      await load();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Upload failed.", "error");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const renameAsset = async (asset: MediaAsset, nextTitle: string) => {
    if (!nextTitle.trim()) return;
    await api.patch(`/media/${asset.id}`, { title: nextTitle.trim() });
    notify("Asset renamed.", "success");
    await load();
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    await api.del(`/media/${deleteTarget.id}`);
    setDeleteTarget(null);
    notify("Asset deleted.", "success");
    await load();
  };

  return (
    <>
      <PageHeader
        title="Media Library"
        subtitle="Centralized storage for images, videos, logos, audio, and documents (strict MIME & size validation)."
        actions={can("media.write") ? (
          <div className="row" style={{ flexWrap: "wrap" }}>
            <select className="select" style={{ width: 120 }} value={uploadType} onChange={(e) => setUploadType(e.target.value as MediaAssetType)}>
              {MEDIA_ASSET_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
            <select className="select" style={{ width: 140 }} value={uploadFolder} onChange={(e) => setUploadFolder(e.target.value)}>
              {MEDIA_FOLDERS.map((f) => <option key={f} value={f}>{f}</option>)}
            </select>
            <label className="row subtle" style={{ fontSize: 12 }}>
              <input type="checkbox" checked={uploadPublic} onChange={(e) => setUploadPublic(e.target.checked)} />
              Public
            </label>
            <input ref={fileRef} type="file" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) void handleUpload(f); }} />
            <button type="button" className="btn btn-primary" disabled={uploading} onClick={() => fileRef.current?.click()}>
              <Upload size={15} /> {uploading ? "Uploading..." : "Upload File"}
            </button>
          </div>
        ) : undefined}
      />

      <div className="toolbar">
        <div className="search-box">
          <Search size={15} />
          <input className="input" placeholder="Search files..." value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
        </div>
        <select className="select" style={{ width: 150 }} value={typeFilter} onChange={(e) => { setTypeFilter(e.target.value); setPage(1); }}>
          <option value="all">All Types</option>
          {MEDIA_ASSET_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
        <select className="select" style={{ width: 160 }} value={folderFilter} onChange={(e) => { setFolderFilter(e.target.value); setPage(1); }}>
          <option value="all">All Folders</option>
          {MEDIA_FOLDERS.map((f) => <option key={f} value={f}>{f}</option>)}
        </select>
      </div>

      {loading ? (
        <div className="card"><LoadingBlock rows={5} /></div>
      ) : assets.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={<ImageIcon size={20} />}
            title="No media files uploaded yet"
            description="Upload images, logos, videos, audio, or PDFs directly to Supabase Storage buckets."
          />
        </div>
      ) : (
        <div className="stack">
          <div className="grid-auto">
            {assets.map((asset) => {
              const url = asset.publicUrl || asset.signedUrl;
              return (
                <div key={asset.id} className="card" style={{ overflow: "hidden" }}>
                  <div
                    onClick={() => setPreview(asset)}
                    style={{
                      height: 148,
                      background: "var(--surface-muted)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      cursor: "pointer",
                      overflow: "hidden",
                    }}
                  >
                    {(asset.assetType === "image" || asset.assetType === "logo") && url ? (
                      <img src={url} alt={asset.altText || asset.title} loading="lazy" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                    ) : asset.assetType === "video" ? (
                      <Video size={28} color="var(--text-secondary)" />
                    ) : asset.assetType === "audio" ? (
                      <Music size={28} color="var(--text-secondary)" />
                    ) : (
                      <FileText size={28} color="var(--text-secondary)" />
                    )}
                  </div>
                  <div className="card-pad stack-sm">
                    <div className="row-between">
                      <span className="truncate" style={{ fontWeight: 600, fontSize: 13 }}>{asset.title}</span>
                      <Badge tone={asset.storageBucket === "media-public" ? "green" : "neutral"}>{asset.assetType}</Badge>
                    </div>
                    <div className="row-between subtle">
                      <span>{formatBytes(asset.sizeBytes)} · {asset.folder}</span>
                      <span>{formatDate(asset.createdAt)}</span>
                    </div>
                    {can("media.delete") && (
                      <div className="row" style={{ justifyContent: "flex-end", marginTop: 4 }}>
                        <button type="button" className="btn btn-ghost btn-sm" onClick={() => {
                          const next = window.prompt("Rename asset", asset.title);
                          if (next) void renameAsset(asset, next);
                        }}>Rename</button>
                        <button type="button" className="btn btn-ghost btn-icon" onClick={() => setDeleteTarget(asset)} aria-label="Delete">
                          <Trash2 size={14} color="var(--danger)" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
          <Pagination meta={meta} onPage={setPage} />
        </div>
      )}

      {preview && (
        <Modal title={preview.title} wide onClose={() => setPreview(null)}>
          <div className="stack">
            {(preview.assetType === "image" || preview.assetType === "logo") && (preview.publicUrl || preview.signedUrl) ? (
              <img src={(preview.publicUrl || preview.signedUrl)!} alt={preview.title} style={{ maxWidth: "100%", maxHeight: 420, objectFit: "contain", borderRadius: 10, background: "var(--bg)" }} />
            ) : preview.assetType === "video" && (preview.publicUrl || preview.signedUrl) ? (
              <video src={(preview.publicUrl || preview.signedUrl)!} controls preload="metadata" style={{ width: "100%", maxHeight: 420, borderRadius: 10 }} />
            ) : preview.assetType === "audio" && (preview.publicUrl || preview.signedUrl) ? (
              <audio src={(preview.publicUrl || preview.signedUrl)!} controls />
            ) : (
              <div className="muted">Preview available via direct download link.</div>
            )}
            <div className="row-between muted">
              <span>{preview.mimeType} · {formatBytes(preview.sizeBytes)}</span>
              {(preview.publicUrl || preview.signedUrl) && (
                <a className="btn btn-secondary btn-sm" href={(preview.publicUrl || preview.signedUrl)!} target="_blank" rel="noopener noreferrer">
                  Open File
                </a>
              )}
            </div>
          </div>
        </Modal>
      )}

      {deleteTarget && (
        <ConfirmModal
          title="Delete Media Asset"
          message={`Delete "${deleteTarget.title}" from storage permanently?`}
          confirmLabel="Delete"
          onCancel={() => setDeleteTarget(null)}
          onConfirm={() => void handleDelete()}
        />
      )}
    </>
  );
}
