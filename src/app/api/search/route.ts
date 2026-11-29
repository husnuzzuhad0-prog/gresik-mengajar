import { NextResponse } from "next/server";
import { getGalleryData, getPrograms, getPublishedNews } from "@/lib/data";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = (searchParams.get("q") || "").trim().toLowerCase();

  if (q.length < 2) {
    return NextResponse.json({ results: [] });
  }

  const [{ data: programs }, { data: news }, { items: galleries }] =
    await Promise.all([
      getPrograms(false),
      getPublishedNews({ search: q, limit: 5 }),
      getGalleryData(),
    ]);

  const matchedPrograms = programs
    .filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.short_description.toLowerCase().includes(q)
    )
    .slice(0, 4)
    .map((p) => ({
      type: "program" as const,
      title: p.name,
      subtitle: p.short_description,
      href: `/program/${p.slug}`,
    }));

  const matchedNews = news.slice(0, 4).map((n) => ({
    type: "news" as const,
    title: n.title,
    subtitle: n.summary,
    href: `/berita/${n.slug}`,
  }));

  const matchedGalleries = galleries
    .filter(
      (g) =>
        g.caption.toLowerCase().includes(q) ||
        g.category.toLowerCase().includes(q)
    )
    .slice(0, 3)
    .map((g) => ({
      type: "gallery" as const,
      title: g.caption || g.category,
      subtitle: `${g.category} (${g.year})`,
      href: "/dokumentasi",
    }));

  return NextResponse.json({
    results: [...matchedPrograms, ...matchedNews, ...matchedGalleries],
  });
}
