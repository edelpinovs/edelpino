import type { NextConfig } from "next";
import { localizedRewrites } from "./src/lib/routes";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // The chat and Telegram routes read the MDX projects and posts at request time.
  outputFileTracingIncludes: {
    "/api/ask": ["./content/**/*"],
    "/api/telegram": ["./content/**/*"],
  },
  // Keep server functions small on Vercel (Functions Storage counts every deployment).
  // sharp is only used by `next start` to optimize images; Vercel optimizes them itself.
  // The demo videos are served from the CDN and every page that shows them is prerendered.
  outputFileTracingExcludes: {
    "/*": ["./node_modules/sharp/**/*", "./node_modules/@img/**/*", "./public/videos/**/*"],
  },
  // Spanish URLs (/es/proyectos) are served by the English route folders (/es/projects).
  async rewrites() {
    return localizedRewrites();
  },
};

export default nextConfig;
