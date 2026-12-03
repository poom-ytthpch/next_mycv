import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  async rewrites() {
    return [{ source: "/YutthapichaiCV.pdf", destination: "/api/resume" }];
  },
};

export default nextConfig;
