import { NextResponse } from "next/server";
import { waitlistSchema } from "@/lib/demo-request-schema";

const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX_REQUESTS = 10;
const rateBuckets = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const timestamps = (rateBuckets.get(ip) ?? []).filter(
    (ts) => now - ts < RATE_WINDOW_MS
  );
  if (timestamps.length >= RATE_MAX_REQUESTS) {
    rateBuckets.set(ip, timestamps);
    return true;
  }
  timestamps.push(now);
  rateBuckets.set(ip, timestamps);
  return false;
}

export async function POST(request: Request) {
  const forwarded = request.headers.get("x-forwarded-for");
  const clientIp = forwarded?.split(",")[0]?.trim() || "local";

  if (isRateLimited(clientIp)) {
    return NextResponse.json(
      {
        ok: false,
        code: "RATE_LIMITED",
        message: "Too many signup attempts. Please wait a few minutes and try again.",
      },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, code: "INVALID_JSON", message: "Invalid request payload." },
      { status: 400 }
    );
  }

  const parsed = waitlistSchema.safeParse(body);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      if (!fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return NextResponse.json(
      {
        ok: false,
        code: "VALIDATION_ERROR",
        message: "Please review the highlighted fields.",
        fieldErrors,
      },
      { status: 400 }
    );
  }

  const d = parsed.data;
  if (d.website && d.website.trim().length > 0) {
    return NextResponse.json(
      { ok: false, code: "SPAM_DETECTED", message: "Submission could not be accepted." },
      { status: 400 }
    );
  }
  if (typeof d.formStartedAt === "number" && Date.now() - d.formStartedAt < 1200) {
    return NextResponse.json(
      { ok: false, code: "SPAM_DETECTED", message: "Please take a moment before submitting." },
      { status: 400 }
    );
  }

  const backendOrigin = (
    process.env.BACKEND_PUBLIC_URL?.trim() || "http://localhost:4000"
  ).replace(/\/+$/, "");

  try {
    const backendRes = await fetch(`${backendOrigin}/api/public/waitlist`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(forwarded ? { "x-forwarded-for": forwarded } : {}),
      },
      body: JSON.stringify(d),
      signal: AbortSignal.timeout(10000),
    });

    const json = (await backendRes.json().catch(() => null)) as {
      ok?: boolean;
      code?: string;
      message?: string;
      fieldErrors?: Record<string, string>;
      data?: { alreadyJoined?: boolean; message?: string };
    } | null;

    if (!backendRes.ok || !json?.ok) {
      return NextResponse.json(
        {
          ok: false,
          code: json?.code || "SIGNUP_FAILED",
          message: json?.message || "Could not complete early-access signup right now.",
          ...(json?.fieldErrors ? { fieldErrors: json.fieldErrors } : {}),
        },
        { status: backendRes.status >= 400 ? backendRes.status : 502 }
      );
    }

    return NextResponse.json(
      {
        ok: true,
        alreadyJoined: Boolean(json.data?.alreadyJoined),
        message: json.data?.message || "You're on the early-access list.",
      },
      { status: backendRes.status }
    );
  } catch {
    return NextResponse.json(
      {
        ok: false,
        code: "BACKEND_UNREACHABLE",
        message: "Waitlist service is temporarily unreachable. Please try again shortly.",
      },
      { status: 503 }
    );
  }
}
