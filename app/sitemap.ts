import type { MetadataRoute } from "next";
import { neon } from "@neondatabase/serverless";

const siteUrl = "https://e-commerce-bhs.vercel.app";
const exponairSections = ["services", "packages", "gallery", "faqs", "booking", "terms", "reviews"];

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const entries: MetadataRoute.Sitemap = [
    { url: siteUrl, lastModified: now, changeFrequency: "weekly", priority: 0.5 },
    { url: `${siteUrl}/exponair`, lastModified: now, changeFrequency: "weekly", priority: 1 },
    ...exponairSections.map((section) => ({
      url: `${siteUrl}/exponair/${section}`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: section === "services" || section === "packages" ? 0.9 : 0.7,
    })),
    { url: `${siteUrl}/storefronts`, lastModified: now, changeFrequency: "monthly", priority: 0.4 },
  ];

  // Include active tenant storefronts automatically as the platform grows.
  // Exponair's primary public URL is /exponair, so omit its legacy /store URL.
  if (process.env.DATABASE_URL) {
    try {
      const sql = neon(process.env.DATABASE_URL);
      const tenants = await sql.query(
        "SELECT slug, updated_at FROM public.tenants WHERE status = 'active' AND deleted_at IS NULL AND slug <> $1 ORDER BY updated_at DESC",
        ["exponair-events-management"],
      ) as Array<{ slug: string; updated_at: Date | string }>;

      for (const tenant of tenants) {
        if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(tenant.slug)) continue;
        entries.push({
          url: `${siteUrl}/store/${tenant.slug}`,
          lastModified: tenant.updated_at ? new Date(tenant.updated_at) : now,
          changeFrequency: "weekly",
          priority: 0.8,
        });
      }
    } catch (error) {
      // Keep the core public sitemap available if the tenant database is
      // temporarily unavailable; active tenant URLs will appear on the next run.
      console.error("Unable to load active storefront URLs for sitemap:", error);
    }
  }

  return entries;
}
