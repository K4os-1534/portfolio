import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Framework defaults for new App Router apps in Next 16.5 (see DECISIONS D-08, D-09).
  cacheComponents: true,
  partialPrefetching: true,

  // Files ending in `.dev.tsx` are pages only under `next dev`. That is how
  // the design gallery exists in development and is simply not a route in a
  // production build.
  pageExtensions: process.env.NODE_ENV === "development" ? ["tsx", "ts", "dev.tsx"] : ["tsx", "ts"],

  // Do not advertise the framework to every visitor.
  poweredByHeader: false,

  reactStrictMode: true,
  skipTrailingSlashRedirect: true,

  async rewrites() {
    return {
      beforeFiles: [
        {
          source: "/:area",
          has: [{ type: "header", key: "x-portfolio-admin-route", value: "1" }],
          destination: "/admin",
        },
      ],
      afterFiles: [],
      fallback: [],
    };
  },

  turbopack: {
    rules: {
      "*.css": {
        // Official Tailwind CSS v4 integration for Turbopack.
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
