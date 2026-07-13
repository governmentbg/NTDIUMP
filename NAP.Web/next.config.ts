import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin();

// Hardcoded basePath for all environments (single Docker image)
const basePath = "/bgnap/portal";

console.log("[next.config.ts] basePath:", basePath);

const nextConfig: NextConfig = {
  output: 'standalone',
  basePath,
  serverExternalPackages: ["pino", "pino-pretty"],
  // Expose basePath to client-side code
  env: {
    NEXT_PUBLIC_BASE_PATH: basePath,
  },
  webpack: (config) => {
    // ArcGIS SDK webpack configuration
    config.resolve.alias = {
      ...config.resolve.alias,
    };

    return config;
  }
};

export default withNextIntl(nextConfig);
