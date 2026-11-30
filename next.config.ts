import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async rewrites() {
    return [{ source: "/YutthapichaiCV.pdf", destination: "/api/resume" }];
  },
};

export default nextConfig;
