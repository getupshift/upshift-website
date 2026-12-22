import crypto from "node:crypto";
import path from "node:path";

export function hashIdentifier(raw: string): string {
  return crypto.createHash("sha256").update(`upshift-admin:${raw}`).digest("hex").slice(0, 32);
}

export function timingSafeEqualStr(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function sanitizeFileName(name: string): string {
  const base = path.basename(name).replace(/[^a-zA-Z0-9._-]+/g, "-").replace(/-+/g, "-");
  return base.slice(0, 100) || "file";
}

/** Neutralize spreadsheet formula injection (=, +, -, @, tab, CR) on CSV export. */
export function csvCell(value: unknown): string {
  const str = value === null || value === undefined ? "" : String(value);
  const neutralized = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return `"${neutralized.replaceAll('"', '""')}"`;
}

/** Basic magic-byte signature verification for common upload types. */
export function verifyFileMagicBytes(buffer: Uint8Array, mimeType: string): boolean {
  if (buffer.length < 4) return false;
  const b = (i: number) => buffer[i];
  const ascii = (start: number, len: number) =>
    Buffer.from(buffer.slice(start, start + len)).toString("ascii");

  switch (mimeType) {
    case "image/jpeg":
      return b(0) === 0xff && b(1) === 0xd8 && b(2) === 0xff;
    case "image/png":
      return b(0) === 0x89 && b(1) === 0x50 && b(2) === 0x4e && b(3) === 0x47;
    case "image/webp":
      return buffer.length >= 12 && ascii(0, 4) === "RIFF" && ascii(8, 4) === "WEBP";
    case "image/avif":
      return buffer.length >= 12 && ascii(4, 4) === "ftyp";
    case "image/svg+xml": {
      const head = Buffer.from(buffer.slice(0, 256)).toString("utf8").trim().toLowerCase();
      // Reject scripts or event handlers in SVG uploads to reduce XSS risk
      if (head.includes("<script") || /on\w+\s*=/.test(head)) return false;
      return head.includes("<svg") || head.startsWith("<?xml");
    }
    case "application/pdf":
      return ascii(0, 4) === "%PDF";
    case "video/mp4":
    case "video/quicktime":
    case "audio/mp4":
      return buffer.length >= 12 && (ascii(4, 4) === "ftyp" || ascii(4, 4) === "moov" || ascii(4, 4) === "wide");
    case "video/webm":
    case "audio/webm":
      return b(0) === 0x1a && b(1) === 0x45 && b(2) === 0xdf && b(3) === 0xa3;
    case "audio/mpeg":
      return ascii(0, 3) === "ID3" || (b(0) === 0xff && (b(1) & 0xe0) === 0xe0);
    case "audio/wav":
      return buffer.length >= 12 && ascii(0, 4) === "RIFF" && ascii(8, 4) === "WAVE";
    case "audio/ogg":
      return ascii(0, 4) === "OggS";
    case "application/vnd.openxmlformats-officedocument.wordprocessingml.document":
    case "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet":
      return b(0) === 0x50 && b(1) === 0x4b && b(2) === 0x03 && b(3) === 0x04;
    case "text/plain":
    case "text/csv":
      return true;
    default:
      return false;
  }
}

export function getClientIp(headers: Headers): string {
  const fwd = headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0]?.trim() || "unknown";
  return headers.get("x-real-ip")?.trim() || "local";
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 100);
}
