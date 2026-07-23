import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n.ts");

  let nextConfig: NextConfig = {
    reactStrictMode: true,
    images: {
      minimumCacheTTL: 60 * 60 * 24 * 30,
      deviceSizes: [360, 480, 640, 750, 828, 1080, 1200, 1920],
      imageSizes: [64, 96, 128, 256, 384],
      formats: ["image/avif", "image/webp"],
      remotePatterns: [
        { protocol: "https", hostname: "iranofogh.site" },
      ],
    },
    allowedDevOrigins: ["*.space-z.ai", "*.z.ai", "127.0.0.1"],
  };

  if (process.env.VERCEL) {
    nextConfig = {
      ...nextConfig,
      output: "standalone",
      outputFileTracingIncludes: {
        "/*": [
          "./node_modules/.prisma/client/**/*",
          "./prisma/**/*",
          "./src/data/**/*",
        ],
      },
    };
  }

// Bundle analyzer (enabled via ANALYZE=true environment variable)
if (process.env.ANALYZE === "true") {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const withBundleAnalyzer = require("@next/bundle-analyzer")();
  nextConfig = withBundleAnalyzer(nextConfig);
}

nextConfig = {
  ...nextConfig,
  experimental: {
    ...(nextConfig?.experimental ?? {}),
    optimizePackageImports: ["lucide-react", "recharts", "@radix-ui/react-icons"],
  },
};

export default withNextIntl(nextConfig);
