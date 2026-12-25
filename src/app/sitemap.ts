import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date("2026-12-23");
  return ["", "/signup", "/login", "/mau-thiep", "/dieu-khoan", "/bao-mat"].map((path) => ({
    url: `https://picora.vn${path}`,
    lastModified,
  }));
}
