import type { MetadataRoute } from "next";

const siteUrl = "https://e-commerce-bhs.vercel.app";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    { url: siteUrl, lastModified: now, changeFrequency: "weekly", priority: 0.7 },
    { url: `${siteUrl}/exponair`, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${siteUrl}/storefronts`, lastModified: now, changeFrequency: "monthly", priority: 0.5 },
  ];
}
