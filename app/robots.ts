import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/site/config";
export default function robots(): MetadataRoute.Robots {
  const admin = process.env.ADMIN_PATH?.replace(/^\/+|\/+$/g, "");
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/design",
        "/admin",
        "/api/",
        ...(admin && /^[\w/-]+$/.test(admin) ? ["/" + admin] : []),
      ],
    },
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}
