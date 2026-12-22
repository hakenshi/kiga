import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // As páginas .e2e.tsx só existem no build do Playwright
  pageExtensions: process.env.E2E ? ["e2e.tsx", "tsx", "ts"] : ["tsx", "ts"],
  /* config options here */
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
  allowedDevOrigins: ["https://oxford-stowing-subsonic.ngrok-free.dev"],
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
