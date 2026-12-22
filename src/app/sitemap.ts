import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";
import { servicesData } from "@/data/services";
import { workProjects } from "@/data/work";
import { insightsArticles } from "@/data/insights";
import { blogPosts } from "@/data/blog";
import { getPublicProducts } from "@/lib/public-products";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const lastModified = new Date("2026-12-23");
  const products = await getPublicProducts().catch(() => []);

  const staticRoutes: Array<{
    path: string;
    changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
    priority: number;
  }> = [
    { path: "", changeFrequency: "weekly", priority: 1.0 },
    { path: "/services", changeFrequency: "monthly", priority: 0.9 },
    { path: "/products", changeFrequency: "weekly", priority: 0.9 },
    { path: "/solutions", changeFrequency: "monthly", priority: 0.85 },
    { path: "/work", changeFrequency: "monthly", priority: 0.8 },
    { path: "/blog", changeFrequency: "weekly", priority: 0.85 },
    { path: "/about", changeFrequency: "monthly", priority: 0.75 },
    { path: "/insights", changeFrequency: "weekly", priority: 0.8 },
    { path: "/contact", changeFrequency: "monthly", priority: 0.85 },
    { path: "/privacy-policy", changeFrequency: "yearly", priority: 0.4 },
    { path: "/terms-and-conditions", changeFrequency: "yearly", priority: 0.4 },
  ];

  return [
    ...staticRoutes.map((route) => ({
      url: `${siteConfig.siteUrl}${route.path || "/"}`,
      lastModified,
      changeFrequency: route.changeFrequency,
      priority: route.priority,
    })),
    ...products.map((p) => ({
      url: `${siteConfig.siteUrl}/products/${p.slug}`,
      lastModified: new Date(p.updatedAt),
      changeFrequency: "weekly" as const,
      priority: 0.85,
    })),
    ...servicesData.map((s) => ({
      url: `${siteConfig.siteUrl}/services/${s.slug}`,
      lastModified,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
    ...blogPosts.map((p) => ({
      url: `${siteConfig.siteUrl}/blog/${p.slug}`,
      lastModified: new Date(p.publishedDate),
      changeFrequency: "monthly" as const,
      priority: 0.75,
    })),
    ...workProjects.map((p) => ({
      url: `${siteConfig.siteUrl}/work/${p.slug}`,
      lastModified,
      changeFrequency: "monthly" as const,
      priority: 0.65,
    })),
    ...insightsArticles.map((a) => ({
      url: `${siteConfig.siteUrl}/insights/${a.slug}`,
      lastModified: new Date(a.publishedDate),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
  ];
}
