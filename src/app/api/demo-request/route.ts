import { NextResponse } from "next/server";
import { demoRequestSchema } from "@/lib/demo-request-schema";

const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX_REQUESTS = 8;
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
        message: "Too many demo requests in a short window. Please wait a few minutes and try again.",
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

  const parsed = demoRequestSchema.safeParse(body);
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
        message: "Please review the highlighted fields and try again.",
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
    const backendRes = await fetch(`${backendOrigin}/api/public/demo-requests`, {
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
      data?: { id?: string; referenceId?: string; message?: string };
    } | null;

    if (!backendRes.ok || !json?.ok) {
      return NextResponse.json(
        {
          ok: false,
          code: json?.code || "SUBMISSION_FAILED",
          message:
            json?.message ||
            "We could not submit your demo request right now. Please try again shortly.",
          ...(json?.fieldErrors ? { fieldErrors: json.fieldErrors } : {}),
        },
        { status: backendRes.status >= 400 ? backendRes.status : 502 }
      );
    }

    return NextResponse.json(
      {
        ok: true,
        referenceId: json.data?.referenceId,
        message:
          json.data?.message ||
          "Thank you — your demo request has been received. Our team will reach out shortly.",
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      {
        ok: false,
        code: "BACKEND_UNREACHABLE",
        message:
          "Demo request service is temporarily unreachable. Please try again shortly or email us directly.",
      },
      { status: 503 }
    );
  }
}
