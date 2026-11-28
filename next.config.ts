import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Off on Workers: with them on, Next.js 16 hangs every request (opennextjs-cloudflare #1464).
  cacheComponents: false,
  // The dashboard shows this site live in a frame. Do not add X-Frame-Options or narrow frame-ancestors:
  // the preview goes blank. Add other headers beside this one.
  async headers() {
    return [{ source: "/:path*", headers: [{ key: "Content-Security-Policy", value: "frame-ancestors *" }] }];
  },
  agentRules: false,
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

import("@opennextjs/cloudflare").then((m) => m.initOpenNextCloudflareForDev());
