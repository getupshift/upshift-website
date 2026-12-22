import { env } from "../config/env.js";

/**
 * Triggers non-blocking on-demand Next.js cache invalidation whenever public
 * content (portfolio, testimonials, services, CMS) changes in the admin panel.
 */
export async function revalidatePublicSite(tags: string[], paths: string[] = []): Promise<void> {
  if (!env.publicSiteUrl || !env.contactWebhookSecret) return;
  try {
    await fetch(`${env.publicSiteUrl.replace(/\/+$/, "")}/api/revalidate`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${env.contactWebhookSecret}`,
      },
      body: JSON.stringify({ tags, paths }),
      signal: AbortSignal.timeout(4000),
    });
  } catch {
    // Non-blocking: public site cache will still refresh automatically
  }
}
