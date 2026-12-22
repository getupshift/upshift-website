import fs from "node:fs";
import path from "node:path";

// Lightweight .env loader (no extra dependency)
const envPath = path.resolve(process.cwd(), ".env");
if (fs.existsSync(envPath)) {
  const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIndex = trimmed.indexOf("=");
    if (eqIndex <= 0) continue;
    const key = trimmed.slice(0, eqIndex).trim();
    let val = trimmed.slice(eqIndex + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    if (process.env[key] === undefined) {
      process.env[key] = val;
    }
  }
}

const clean = (v?: string) => (v && v.trim().length > 0 ? v.trim() : "");

export const env = {
  port: Number(process.env.PORT || 4000),
  nodeEnv: clean(process.env.NODE_ENV) || "development",
  isProd: clean(process.env.NODE_ENV) === "production",
  adminAppUrl: clean(process.env.ADMIN_APP_URL) || "http://localhost:3001",
  publicSiteUrl: clean(process.env.PUBLIC_SITE_URL) || "http://localhost:3000",
  allowedOrigins: (clean(process.env.ALLOWED_ORIGINS) || "http://localhost:3001,http://localhost:3000")
    .split(",")
    .map((o) => o.trim())
    .filter(Boolean),
  cookieSecure: clean(process.env.COOKIE_SECURE) === "true",
  adminSetupToken: clean(process.env.ADMIN_SETUP_TOKEN),

  supabaseUrl: clean(process.env.SUPABASE_URL),
  supabaseAnonKey: clean(process.env.SUPABASE_ANON_KEY),
  supabaseServiceRoleKey: clean(process.env.SUPABASE_SERVICE_ROLE_KEY),

  contactWebhookSecret: clean(process.env.CONTACT_WEBHOOK_SECRET),

  llmProvider: (clean(process.env.LLM_PROVIDER) || "none").toLowerCase(),
  geminiApiKey: clean(process.env.GEMINI_API_KEY),
  groqApiKey: clean(process.env.GROQ_API_KEY),
  hfToken: clean(process.env.HF_TOKEN),

  hfVideoSpaceId: clean(process.env.HF_VIDEO_SPACE_ID),
  hfVideoSpaceName: clean(process.env.HF_VIDEO_SPACE_NAME) || "Configured HF Video Space",
  hfVideoSpaceEndpoint: clean(process.env.HF_VIDEO_SPACE_ENDPOINT) || "/predict",

  ffmpegPath: clean(process.env.FFMPEG_PATH) || "ffmpeg",
} as const;

export const isSupabaseConfigured = Boolean(
  env.supabaseUrl && env.supabaseAnonKey && env.supabaseServiceRoleKey
);
