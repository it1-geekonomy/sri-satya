import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  reactStrictMode: false,
  cacheComponents: true,
  partialPrefetching: true,
  // Keep title, description, and canonical in <head> for every request.
  htmlLimitedBots: /.*/,
  images: {
    formats: ["image/avif", "image/webp"],
    // All images on the Cloudflare R2 CDN: static website images (/website/…)
    // and CMS uploads (/teams/, /certifications/, /clients/, /projects/, /blogs/ …).
    remotePatterns: [
      {
        protocol: "https",
        hostname: "pub-88ceae84120e4b1b949fe39c82f1cb5f.r2.dev",
      },
      {
        protocol: "https",
        hostname: "*.r2.dev",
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