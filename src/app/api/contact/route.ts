import { NextResponse } from "next/server";
import crypto from "crypto";
import { consultationSchema, contactSchema } from "@/lib/contact-schema";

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
    return {
      ok: true,
      value: {
        kind: "consultation",
        subject: `[UPSHIFT Consultation] ${d.name} — ${needsText}`,
        html: `
          <div style="font-family: Arial, sans-serif; color: #111; line-height: 1.6;">
            <h2 style="margin-bottom: 8px;">New Free Consultation Request</h2>
            <p><strong>Name:</strong> ${escapeHtml(d.name)}</p>
            <p><strong>Phone / WhatsApp:</strong> ${escapeHtml(d.phone)}</p>
            <p><strong>Needs:</strong> ${escapeHtml(needsText)}</p>
          </div>
        `,
        webhookPayload: {
          type: "consultation",
          name: d.name,
          phone: d.phone,
          needs: d.needs,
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

  return {
    ok: true,
    value: {
      kind: "contact",
      subject: `[UPSHIFT Inquiry] ${d.businessName} — ${d.service}`,
      html: `
        <div style="font-family: Arial, sans-serif; color: #111; line-height: 1.6;">
          <h2 style="margin-bottom: 8px;">New Project Inquiry</h2>
          <p><strong>Name:</strong> ${escapeHtml(d.name)}</p>
          <p><strong>Business:</strong> ${escapeHtml(d.businessName)}</p>
          <p><strong>Email:</strong> ${escapeHtml(d.email)}</p>
          <p><strong>Phone:</strong> ${escapeHtml(d.phone || "Not provided")}</p>
          <p><strong>Service:</strong> ${escapeHtml(d.service)}</p>
          <p><strong>Budget:</strong> ${escapeHtml(d.budget || "Not specified")}</p>
          <hr style="margin: 16px 0; border: none; border-top: 1px solid #e5e5e5;" />
          <p><strong>Project Description:</strong></p>
          <p style="white-space: pre-wrap;">${escapeHtml(d.description)}</p>
        </div>
      `,
      webhookPayload: {
        type: "contact",
        name: d.name,
        businessName: d.businessName,
        email: d.email,
        phone: d.phone || null,
        service: d.service,
        budget: d.budget || null,
        description: d.description,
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
  const resendKey = process.env.RESEND_API_KEY?.trim();
  const toEmail = process.env.CONTACT_TO_EMAIL?.trim();
  const fromEmail =
    process.env.CONTACT_FROM_EMAIL?.trim() ||
    "UPSHIFT Website <onboarding@resend.dev>";
  const webhookUrl = process.env.CONTACT_WEBHOOK_URL?.trim();
  const webhookSecret = process.env.CONTACT_WEBHOOK_SECRET?.trim();

  if (resendKey && toEmail) {
    try {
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
      });

      if (!resendRes.ok) {
        return NextResponse.json(
          {
            ok: false,
            code: "DELIVERY_FAILED",
            message:
              "We could not deliver your request through the email provider right now. Please try again later.",
          },
          { status: 502 }
        );
      }

      return NextResponse.json({
        ok: true,
        referenceId,
        message: "Thank you for reaching out. Your request has been delivered to our team.",
      });
    } catch {
      return NextResponse.json(
        {
          ok: false,
          code: "DELIVERY_FAILED",
          message:
            "A network error occurred while sending your request. Please try again shortly.",
        },
        { status: 502 }
      );
    }
  }

  if (webhookUrl) {
    try {
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
      };
      if (webhookSecret) {
        headers.Authorization = `Bearer ${webhookSecret}`;
      }

      const hookRes = await fetch(webhookUrl, {
        method: "POST",
        headers,
        body: JSON.stringify({
          referenceId,
          submittedAt: new Date().toISOString(),
          ...normalized.value.webhookPayload,
        }),
      });

      if (!hookRes.ok) {
        return NextResponse.json(
          {
            ok: false,
            code: "DELIVERY_FAILED",
            message:
              "The configured inquiry webhook returned an error. Please try again later.",
          },
          { status: 502 }
        );
      }

      return NextResponse.json({
        ok: true,
        referenceId,
        message: "Thank you for reaching out. Your request has been delivered.",
      });
    } catch {
      return NextResponse.json(
        {
          ok: false,
          code: "DELIVERY_FAILED",
          message:
            "A network error occurred while forwarding your request. Please try again shortly.",
        },
        { status: 502 }
      );
    }
  }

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
