import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  images: {
    // CMS uploads (team photos, logos, certificates) are served from Cloudflare R2.
    remotePatterns: [{ protocol: "https", hostname: "*.r2.dev" }],
  },
  partialPrefetching: true,
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "pub-88ceae84120e4b1b949fe39c82f1cb5f.r2.dev",
        pathname: "/website/**",
      },
    ],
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