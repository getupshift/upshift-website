import { PlayCircle } from "lucide-react";

function resolveVideoEmbed(
  rawUrl: string | null
): { kind: "iframe"; src: string } | { kind: "video"; src: string } | null {
  if (!rawUrl) return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  // Direct mp4/webm file
  if (/^https?:\/\//i.test(trimmed) && /\.(mp4|webm|mov)(\?.*)?$/i.test(trimmed)) {
    return { kind: "video", src: trimmed };
  }

  try {
    const u = new URL(trimmed);
    const host = u.hostname.replace(/^www\./, "").toLowerCase();

    if (host === "youtube.com" || host === "m.youtube.com") {
      const id = u.searchParams.get("v");
      if (id && /^[a-zA-Z0-9_-]{6,20}$/.test(id)) {
        return { kind: "iframe", src: `https://www.youtube-nocookie.com/embed/${id}` };
      }
      const embedMatch = u.pathname.match(/^\/embed\/([a-zA-Z0-9_-]{6,20})/);
      if (embedMatch) {
        return { kind: "iframe", src: `https://www.youtube-nocookie.com/embed/${embedMatch[1]}` };
      }
    }
    if (host === "youtu.be") {
      const id = u.pathname.replace("/", "");
      if (/^[a-zA-Z0-9_-]{6,20}$/.test(id)) {
        return { kind: "iframe", src: `https://www.youtube-nocookie.com/embed/${id}` };
      }
    }
    if (host === "vimeo.com") {
      const id = u.pathname.split("/").filter(Boolean)[0];
      if (id && /^\d+$/.test(id)) {
        return { kind: "iframe", src: `https://player.vimeo.com/video/${id}` };
      }
    }
  } catch {
    return null;
  }

  return null;
}

export function ProductVideoEmbed({
  videoUrl,
  productName,
  isPreLaunch,
}: {
  videoUrl: string | null;
  productName: string;
  isPreLaunch: boolean;
}) {
  const resolved = resolveVideoEmbed(videoUrl);

  if (!resolved) {
    return (
      <div className="relative overflow-hidden rounded-3xl border border-slate-200 bg-gradient-to-br from-slate-50 via-white to-slate-100 p-8 sm:p-12">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(15,23,42,0.03)_1px,transparent_1px),linear-gradient(to_bottom,rgba(15,23,42,0.03)_1px,transparent_1px)] bg-[size:36px_36px]"
        />
        <div className="relative z-10 mx-auto flex max-w-xl flex-col items-center text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-800 shadow-sm">
            <PlayCircle size={26} strokeWidth={1.6} />
          </span>
          <h3 className="mt-5 font-display text-xl font-semibold text-slate-950 sm:text-2xl">
            Walkthrough video {isPreLaunch ? "coming soon" : "available on request"}
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            We haven&apos;t published a recorded demo video for {productName} yet. Request
            a guided session below to review the product roadmap and architecture with our
            team directly.
          </p>
          <a
            href="#request-demo"
            className="mt-6 inline-flex items-center justify-center rounded-full bg-[#0D0F12] px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-slate-800"
          >
            Request a live walkthrough
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-3xl border border-slate-200 bg-slate-950 shadow-[0_24px_60px_-30px_rgba(15,23,42,0.3)]">
      <div className="relative aspect-video w-full">
        {resolved.kind === "video" ? (
          <video
            src={resolved.src}
            controls
            preload="metadata"
            className="h-full w-full object-cover"
          >
            Your browser does not support embedded video playback.
          </video>
        ) : (
          <iframe
            src={resolved.src}
            title={`${productName} demo video`}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="h-full w-full border-0"
          />
        )}
      </div>
    </div>
  );
}
