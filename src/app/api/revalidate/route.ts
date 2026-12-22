import crypto from "node:crypto";
import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

/**
 * Secret-protected cache invalidation webhook called by /backend whenever an
 * admin publishes, updates, or deletes public content.
 */
export async function POST(request: Request) {
  const secret = process.env.CONTACT_WEBHOOK_SECRET?.trim();
  if (!secret) {
    return NextResponse.json(
      { ok: false, code: "NOT_CONFIGURED" },
      { status: 503 }
    );
  }

  const auth = request.headers.get("authorization") ?? "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7).trim() : "";
  if (!token || !safeEqual(token, secret)) {
    return NextResponse.json(
      { ok: false, code: "UNAUTHORIZED" },
      { status: 401 }
    );
  }

  const body = (await request.json().catch(() => ({}))) as {
    tags?: unknown;
    paths?: unknown;
  };

  const allowedTags = new Set([
    "public-work",
    "public-testimonials",
    "public-services",
    "public-products",
    "public-cms",
  ]);
  const tags = Array.isArray(body.tags)
    ? body.tags.map(String).filter((t) => allowedTags.has(t))
    : [];
  const paths = Array.isArray(body.paths)
    ? body.paths.map(String).filter((p) => p.startsWith("/"))
    : [];

  for (const tag of tags) {
    if (tag === "public-products") {
      // Immediate expiry so admin add/edit/delete/status changes show right away
      revalidateTag(tag, { expire: 0 });
    } else {
      revalidateTag(tag, "max");
    }
  }
  for (const p of paths) {
    if (p === "/sitemap.xml") {
      revalidatePath(p);
    } else {
      revalidatePath(p, "page");
    }
  }

  return NextResponse.json({ ok: true, revalidatedTags: tags, revalidatedPaths: paths });
}
