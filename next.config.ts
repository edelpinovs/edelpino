import type { NextConfig } from "next";
import { localizedRewrites } from "./src/lib/routes";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // The chat route reads the MDX projects and posts at request time.
  outputFileTracingIncludes: { "/api/ask": ["./content/**/*"] },
  // Spanish URLs (/es/proyectos) are served by the English route folders (/es/projects).
  async rewrites() {
    return localizedRewrites();
  },
};

export default nextConfig;
