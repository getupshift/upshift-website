import { Hono } from "hono";
import { serve } from "@hono/node-server";
import { cors } from "hono/cors";
import { env } from "./config/env.js";
import { authRoutes } from "./routes/auth.js";
import { webhookRoutes } from "./routes/webhooks.js";
import { publicRoutes } from "./routes/public.js";
import { dashboardRoutes } from "./routes/dashboard.js";
import { leadsRoutes } from "./routes/leads.js";
import { projectsRoutes } from "./routes/projects.js";
import { contentRoutes } from "./routes/content.js";
import { productsRoutes } from "./routes/products.js";
import { demoRequestsRoutes } from "./routes/demoRequests.js";
import { waitlistRoutes } from "./routes/waitlist.js";
import { mediaRoutes } from "./routes/media.js";
import { videoRoutes } from "./routes/video.js";
import { settingsRoutes } from "./routes/settings.js";

const app = new Hono();

// Security headers & no-store cache protection for admin API
app.use("*", async (c, next) => {
  await next();
  c.header("X-Content-Type-Options", "nosniff");
  c.header("X-Frame-Options", "DENY");
  c.header("Referrer-Policy", "strict-origin-when-cross-origin");
  c.header("Cache-Control", "no-store");
});

// Strict CORS allowlist (required for HttpOnly cookie auth)
app.use(
  "/api/*",
  cors({
    origin: (origin) => {
      if (!origin) return "";
      return env.allowedOrigins.includes(origin) ? origin : "";
    },
    allowMethods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowHeaders: ["Content-Type", "Authorization"],
    credentials: true,
    maxAge: 600,
  })
);

// Public webhook endpoint (secret-authenticated, used by untouched public /api/contact)
app.route("/api/webhooks", webhookRoutes);
app.route("/api/public", publicRoutes);

// Admin API routes
app.route("/api/admin", authRoutes);
app.route("/api/admin/dashboard", dashboardRoutes);
app.route("/api/admin/leads", leadsRoutes);
app.route("/api/admin/projects", projectsRoutes);
app.route("/api/admin/content", contentRoutes);
app.route("/api/admin/products", productsRoutes);
app.route("/api/admin/demo-requests", demoRequestsRoutes);
app.route("/api/admin/waitlist", waitlistRoutes);
app.route("/api/admin/media", mediaRoutes);
app.route("/api/admin/video", videoRoutes);
app.route("/api/admin/settings", settingsRoutes);

// Global error & 404 handlers (never leak stack traces)
app.notFound((c) => c.json({ ok: false, code: "NOT_FOUND", message: "Endpoint not found." }, 404));
app.onError((err, c) => {
  if (!env.isProd) console.error("[upshift-backend]", err);
  return c.json({ ok: false, code: "INTERNAL_ERROR", message: "An unexpected server error occurred." }, 500);
});

serve({ fetch: app.fetch, port: env.port }, (info) => {
  console.log(`UPSHIFT backend listening on http://localhost:${info.port}`);
});
