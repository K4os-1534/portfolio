import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "**" },
    ],
  },
  // Allow MDX remote content
  experimental: {
    mdxRs: false,
  },
};

export default nextConfig;
