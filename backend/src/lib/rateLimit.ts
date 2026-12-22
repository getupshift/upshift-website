import { isSupabaseConfigured } from "../config/env.js";
import { getAdminClient } from "./supabase.js";
import { hashIdentifier } from "./security.js";

const memoryBuckets = new Map<string, { attempts: number; windowStart: number; lockedUntil: number }>();

export interface RateLimitResult {
  allowed: boolean;
  retryAfterSec: number;
}

export async function checkRateLimit(
  rawKey: string,
  maxAttempts: number,
  windowMs: number,
  lockMs = windowMs
): Promise<RateLimitResult> {
  const key = hashIdentifier(rawKey);
  const now = Date.now();

  if (!isSupabaseConfigured) {
    const entry = memoryBuckets.get(key);
    if (entry && entry.lockedUntil > now) {
      return { allowed: false, retryAfterSec: Math.ceil((entry.lockedUntil - now) / 1000) };
    }
    if (!entry || now - entry.windowStart > windowMs) {
      memoryBuckets.set(key, { attempts: 1, windowStart: now, lockedUntil: 0 });
      return { allowed: true, retryAfterSec: 0 };
    }
    entry.attempts += 1;
    if (entry.attempts > maxAttempts) {
      entry.lockedUntil = now + lockMs;
      return { allowed: false, retryAfterSec: Math.ceil(lockMs / 1000) };
    }
    return { allowed: true, retryAfterSec: 0 };
  }

  try {
    const db = getAdminClient();
    const { data } = await db
      .from("auth_rate_limits")
      .select("attempts, window_started_at, locked_until")
      .eq("key", key)
      .maybeSingle();

    if (data?.locked_until && new Date(data.locked_until).getTime() > now) {
      return {
        allowed: false,
        retryAfterSec: Math.ceil((new Date(data.locked_until).getTime() - now) / 1000),
      };
    }

    const windowStarted = data?.window_started_at ? new Date(data.window_started_at).getTime() : 0;
    if (!data || now - windowStarted > windowMs) {
      await db.from("auth_rate_limits").upsert({
        key,
        attempts: 1,
        window_started_at: new Date(now).toISOString(),
        locked_until: null,
      });
      return { allowed: true, retryAfterSec: 0 };
    }

    const nextAttempts = (data.attempts ?? 0) + 1;
    const lockedUntil = nextAttempts > maxAttempts ? new Date(now + lockMs).toISOString() : null;
    await db
      .from("auth_rate_limits")
      .update({ attempts: nextAttempts, locked_until: lockedUntil })
      .eq("key", key);

    if (lockedUntil) {
      return { allowed: false, retryAfterSec: Math.ceil(lockMs / 1000) };
    }
    return { allowed: true, retryAfterSec: 0 };
  } catch {
    // Fail open only for telemetry hiccup while keeping memory limiter active
    return { allowed: true, retryAfterSec: 0 };
  }
}

export async function clearRateLimit(rawKey: string): Promise<void> {
  const key = hashIdentifier(rawKey);
  memoryBuckets.delete(key);
  if (!isSupabaseConfigured) return;
  try {
    await getAdminClient().from("auth_rate_limits").delete().eq("key", key);
  } catch {
    // ignore cleanup error
  }
}
