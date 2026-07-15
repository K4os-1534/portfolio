import type { NextConfig } from "next";
import { withPayload } from '@payloadcms/next/withPayload'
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

export default withPayload(nextConfig);
