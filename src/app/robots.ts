import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/platform", "/api"] },
    sitemap: "https://picora.vn/sitemap.xml",
    host: "https://picora.vn",
  };
}
