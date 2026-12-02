import type { MetadataRoute } from "next";
import { getPrograms, getPublishedNews } from "@/lib/data";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

  const staticRoutes = [
    "",
    "/profil",
    "/program",
    "/berita",
    "/dokumentasi",
    "/relawan",
    "/direktori-relawan",
    "/download-apk",
    "/kemitraan",
    "/kontak",
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: route === "" ? 1 : 0.8,
  }));

  const [{ data: programs }, { data: news }] = await Promise.all([
    getPrograms(false),
    getPublishedNews(),
  ]);

  const programRoutes = programs.map((p) => ({
    url: `${baseUrl}/program/${p.slug}`,
    lastModified: new Date(p.updated_at || p.created_at),
    changeFrequency: "weekly" as const,
    priority: 0.7,
  }));

  const newsRoutes = news.map((n) => ({
    url: `${baseUrl}/berita/${n.slug}`,
    lastModified: new Date(n.updated_at || n.created_at),
    changeFrequency: "daily" as const,
    priority: 0.7,
  }));

  return [...staticRoutes, ...programRoutes, ...newsRoutes];
}
