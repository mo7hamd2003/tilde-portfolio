import type { NextConfig } from "next";

// Static export keeps hosting simple (Vercel, or any static host).
// PREVIEW_RELATIVE=1 is only used to build a self-contained preview bundle.
const nextConfig: NextConfig = {
  output: "export",
  images: { unoptimized: true },
  trailingSlash: false,
  ...(process.env.PREVIEW_RELATIVE ? { assetPrefix: "." } : {}),
};

export default nextConfig;
