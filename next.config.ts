import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Lets the e2e suite keep a second build (artists flag off) next to the normal one.
  distDir: process.env.NEXT_DIST_DIR || ".next",
  poweredByHeader: false,
  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [75, 85],
    // Logos uploaded in the ScanEvent Manager.
    remotePatterns: [{ protocol: "https", hostname: "scanevent.net", pathname: "/manager/uploads/**" }],
  },
};

export default withNextIntl(nextConfig);
