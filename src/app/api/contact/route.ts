import { NextResponse } from "next/server";
import crypto from "crypto";
import { consultationSchema, contactSchema } from "@/lib/contact-schema";
import { ALL_DIVISION_LABELS, inferDivisionFromService, type DivisionId } from "@/lib/divisions";

const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX_REQUESTS = 5;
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

function escapeHtml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

interface NormalizedInquiry {
  kind: "consultation" | "contact";
  subject: string;
  html: string;
  webhookPayload: Record<string, unknown>;
}

function buildInquiry(body: unknown):
  | { ok: true; value: NormalizedInquiry }
  | { ok: false; fieldErrors: Record<string, string>; message: string; spam?: boolean } {
  const isConsultation =
    typeof body === "object" &&
    body !== null &&
    (body as { type?: unknown }).type === "consultation";

  if (isConsultation) {
    const parsed = consultationSchema.safeParse(body);
    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? "form");
        if (!fieldErrors[key]) fieldErrors[key] = issue.message;
      }
      return {
        ok: false,
        fieldErrors,
        message: "Please review the highlighted fields and try again.",
      };
    }

    const d = parsed.data;
    if (d.website && d.website.length > 0) {
      return {
        ok: false,
        spam: true,
        fieldErrors: {},
        message: "Submission could not be accepted.",
      };
    }

    const needsText = d.needs.join(", ");
    const resolvedDivision: DivisionId = d.division ?? inferDivisionFromService(needsText);
    const divisionLabel = ALL_DIVISION_LABELS[resolvedDivision];
    return {
      ok: true,
      value: {
        kind: "consultation",
        subject: `[${divisionLabel} Consultation] ${d.name} — ${needsText}`,
        html: `
          <div style="font-family: Arial, sans-serif; color: #111; line-height: 1.6;">
            <h2 style="margin-bottom: 8px;">New Free Consultation Request</h2>
            <p><strong>Division:</strong> ${escapeHtml(divisionLabel)}</p>
            <p><strong>Name:</strong> ${escapeHtml(d.name)}</p>
            <p><strong>Phone / WhatsApp:</strong> ${escapeHtml(d.phone)}</p>
            <p><strong>Needs:</strong> ${escapeHtml(needsText)}</p>
            ${d.sourcePage ? `<p><strong>Source Page:</strong> ${escapeHtml(d.sourcePage)}</p>` : ""}
          </div>
        `,
        webhookPayload: {
          type: "consultation",
          division: resolvedDivision,
          name: d.name,
          phone: d.phone,
          needs: d.needs,
          ...(d.sourcePage ? { sourcePage: d.sourcePage } : {}),
        },
      },
    };
  }

  const parsed = contactSchema.safeParse(body);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      if (!fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return {
      ok: false,
      fieldErrors,
      message: "Please review the highlighted fields and try again.",
    };
  }

  const d = parsed.data;
  if (d.website && d.website.length > 0) {
    return {
      ok: false,
      spam: true,
      fieldErrors: {},
      message: "Submission could not be accepted.",
    };
  }
  if (typeof d.formStartedAt === "number" && Date.now() - d.formStartedAt < 1200) {
    return {
      ok: false,
      spam: true,
      fieldErrors: {},
      message: "Please take a moment before submitting the form.",
    };
  }

  const resolvedDivision: DivisionId = d.division ?? inferDivisionFromService(d.service);
  const divisionLabel = ALL_DIVISION_LABELS[resolvedDivision];

  return {
    ok: true,
    value: {
      kind: "contact",
      subject: `[${divisionLabel} Inquiry] ${d.businessName} — ${d.service}`,
      html: `
        <div style="font-family: Arial, sans-serif; color: #111; line-height: 1.6;">
          <h2 style="margin-bottom: 8px;">New ${escapeHtml(divisionLabel)} Inquiry</h2>
          <p><strong>Division:</strong> ${escapeHtml(divisionLabel)}</p>
          <p><strong>Name:</strong> ${escapeHtml(d.name)}</p>
          <p><strong>Business / Company:</strong> ${escapeHtml(d.businessName)}</p>
          <p><strong>Email:</strong> ${escapeHtml(d.email)}</p>
          <p><strong>Phone:</strong> ${escapeHtml(d.phone || "Not provided")}</p>
          <p><strong>Service / Solution:</strong> ${escapeHtml(d.service)}</p>
          ${d.budget ? `<p><strong>Budget:</strong> ${escapeHtml(d.budget)}</p>` : ""}
          ${d.timeline ? `<p><strong>Timeline:</strong> ${escapeHtml(d.timeline)}</p>` : ""}
          ${d.existingTools ? `<p><strong>Existing Tools:</strong> ${escapeHtml(d.existingTools)}</p>` : ""}
          ${d.expectedUsage ? `<p><strong>Expected Usage:</strong> ${escapeHtml(d.expectedUsage)}</p>` : ""}
          ${d.sourcePage ? `<p><strong>Source Page:</strong> ${escapeHtml(d.sourcePage)}</p>` : ""}
          <hr style="margin: 16px 0; border: none; border-top: 1px solid #e5e5e5;" />
          ${d.businessProblem ? `<p><strong>Business Problem:</strong></p><p style="white-space: pre-wrap;">${escapeHtml(d.businessProblem)}</p>` : ""}
          <p><strong>Project Details / Requirements:</strong></p>
          <p style="white-space: pre-wrap;">${escapeHtml(d.description)}</p>
          ${d.additionalInfo ? `<p><strong>Additional Information:</strong></p><p style="white-space: pre-wrap;">${escapeHtml(d.additionalInfo)}</p>` : ""}
        </div>
      `,
      webhookPayload: {
        type: "contact",
        division: resolvedDivision,
        name: d.name,
        businessName: d.businessName,
        email: d.email,
        phone: d.phone || null,
        service: d.service,
        budget: d.budget || null,
        description: d.description,
        timeline: d.timeline || null,
        existingTools: d.existingTools || null,
        businessProblem: d.businessProblem || null,
        expectedUsage: d.expectedUsage || null,
        additionalInfo: d.additionalInfo || null,
        sourcePage: d.sourcePage || null,
      },
    },
  };
}

export async function POST(request: Request) {
  const forwarded = request.headers.get("x-forwarded-for");
  const clientIp = forwarded?.split(",")[0]?.trim() || "local";

  if (isRateLimited(clientIp)) {
    return NextResponse.json(
      {
        ok: false,
        code: "RATE_LIMITED",
        message: "Too many inquiry attempts in a short window. Please wait a few minutes and try again.",
      },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      {
        ok: false,
        code: "INVALID_JSON",
        message: "Invalid request payload. Please try submitting the form again.",
      },
      { status: 400 }
    );
  }

  const normalized = buildInquiry(body);
  if (!normalized.ok) {
    return NextResponse.json(
      {
        ok: false,
        code: normalized.spam ? "SPAM_DETECTED" : "VALIDATION_ERROR",
        message: normalized.message,
        fieldErrors: normalized.fieldErrors,
      },
      { status: 400 }
    );
  }

  const referenceId = `UP-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
  const submittedAt = new Date().toISOString();
  const resendKey = process.env.RESEND_API_KEY?.trim();
  const toEmail = process.env.CONTACT_TO_EMAIL?.trim();
  const fromEmail =
    process.env.CONTACT_FROM_EMAIL?.trim() ||
    "UPSHIFT Website <onboarding@resend.dev>";
  const webhookUrl = process.env.CONTACT_WEBHOOK_URL?.trim();
  const webhookSecret = process.env.CONTACT_WEBHOOK_SECRET?.trim();

  const hasEmail = Boolean(resendKey && toEmail);
  const hasWebhook = Boolean(webhookUrl);

  if (!hasEmail && !hasWebhook) {
    return NextResponse.json(
      {
        ok: false,
        code: "NOT_CONFIGURED",
        message:
          "All form fields are valid, but live inquiry delivery is not connected yet because no email or webhook credentials are set in this environment.",
      },
      { status: 503 }
    );
  }

  let savedToCrm = false;
  let emailSent = false;

  const tasks: Array<Promise<void>> = [];

  if (hasWebhook) {
    tasks.push(
      (async () => {
        const headers: Record<string, string> = {
          "Content-Type": "application/json",
        };
        if (webhookSecret) {
          headers.Authorization = `Bearer ${webhookSecret}`;
        }
        const hookRes = await fetch(webhookUrl!, {
          method: "POST",
          headers,
          body: JSON.stringify({
            referenceId,
            submittedAt,
            ...normalized.value.webhookPayload,
          }),
          signal: AbortSignal.timeout(8000),
        });
        if (hookRes.ok) {
          savedToCrm = true;
        }
      })().catch(() => {})
    );
  }

  if (hasEmail) {
    tasks.push(
      (async () => {
        const replyTo =
          typeof normalized.value.webhookPayload.email === "string"
            ? normalized.value.webhookPayload.email
            : undefined;

        const resendRes = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${resendKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            from: fromEmail,
            to: [toEmail],
            ...(replyTo ? { reply_to: replyTo } : {}),
            subject: `${normalized.value.subject} (${referenceId})`,
            html: normalized.value.html,
          }),
          signal: AbortSignal.timeout(10000),
        });
        if (resendRes.ok) {
          emailSent = true;
        }
      })().catch(() => {})
    );
  }

  await Promise.allSettled(tasks);

  if (!savedToCrm && !emailSent) {
    return NextResponse.json(
      {
        ok: false,
        code: "DELIVERY_FAILED",
        message:
          "We could not deliver your request right now. Please try again shortly.",
      },
      { status: 502 }
    );
  }

  return NextResponse.json({
    ok: true,
    referenceId,
    savedToCrm,
    emailSent,
    message:
      "Thank you for reaching out. Your request has been received by our team.",
  });
}
