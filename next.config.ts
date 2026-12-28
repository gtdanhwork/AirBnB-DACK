import type { NextConfig } from "next";
import path from "node:path"

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    agentFeedback: true,
    serverActions: {
      bodySizeLimit: "5mb",
    },
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },sassOptions: {
    loadPaths: [
      path.join(process.cwd(), "styles"),
    ],
  },
};

export default nextConfig;
