import type { NextConfig } from "next";

const adminOrigin = process.env.ADMIN_DEPLOY_URL?.trim().replace(/\/+$/, "");
const backendOrigin = process.env.BACKEND_PUBLIC_URL?.trim().replace(/\/+$/, "");

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "wlmbqpkniyctzgxxxdzu.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },
    ],
  },
  async rewrites() {
    const rules: Array<{ source: string; destination: string }> = [];
    if (adminOrigin) {
      rules.push(
        { source: "/admin/assets/:path*", destination: `${adminOrigin}/assets/:path*` },
        { source: "/admin", destination: `${adminOrigin}/` },
        { source: "/admin/:path*", destination: `${adminOrigin}/` }
      );
    }
    if (backendOrigin) {
      rules.push(
        { source: "/api/admin/:path*", destination: `${backendOrigin}/api/admin/:path*` },
        { source: "/api/public/:path*", destination: `${backendOrigin}/api/public/:path*` }
      );
    }
    return rules;
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
