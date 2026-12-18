import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // The whole site is pre-rendered, so we ship plain files (in `out/`) that any static host can serve.
  // Response headers therefore live in public/_headers, not here.
  output: "export",
};

export default nextConfig;
