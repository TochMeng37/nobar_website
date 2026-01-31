import "./app/env"
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "assets.goal.com",
      },
      {
        protocol: "https",
        hostname: "cdn.sportfeeds.io",
      },
    ],
  },
};

export default nextConfig;
