import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar, Eye, User } from "lucide-react";
import { getNewsBySlug, getPublishedNews } from "@/lib/data";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Badge, Card } from "@/components/ui/primitives";
import { ShareButtons } from "@/components/news/ShareButtons";
import { formatDateIndo } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const { data: article } = await getNewsBySlug(slug);
  if (!article) return { title: "Berita Tidak Ditemukan" };
  return {
    title: article.seo_title || article.title,
    description: article.meta_description || article.summary,
    openGraph: {
      title: article.seo_title || article.title,
      description: article.meta_description || article.summary,
      type: "article",
      images: article.thumbnail_url ? [article.thumbnail_url] : undefined,
    },
  };
}

export default async function BeritaDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [{ data: article, isDemo }, { data: recentNews }] = await Promise.all([
    getNewsBySlug(slug),
    getPublishedNews({ limit: 4 }),
  ]);

  if (!article) {
    notFound();
  }

  const related = recentNews
    .filter((item) => item.slug !== article.slug)
    .slice(0, 3);

  return (
    <article className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <Breadcrumbs
        items={[
          { label: "Berita & Artikel", href: "/berita" },
          { label: article.title },
        ]}
      />

      <header className="mb-8 space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="blue">
            {article.category?.name || "Berita Kegiatan"}
          </Badge>
          {isDemo && <Badge variant="demo">DATA DEMO</Badge>}
        </div>

        <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0F294A] leading-tight">
          {article.title}
        </h1>

        <div className="flex flex-wrap items-center gap-4 text-sm text-slate-500 pt-1">
          <span className="inline-flex items-center gap-1.5">
            <User className="h-4 w-4 text-[#1E88E5]" />
            <span>{article.author_name}</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="h-4 w-4 text-[#F97316]" />
            <span>{formatDateIndo(article.published_at || article.created_at)}</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Eye className="h-4 w-4 text-slate-400" />
            <span>{article.views_count || 0} kali dibaca</span>
          </span>
        </div>
      </header>

      {article.thumbnail_url && (
        <div className="mb-8 overflow-hidden rounded-3xl border border-slate-200 shadow-md max-h-[460px]">
          <img
            src={article.thumbnail_url}
            alt={article.title}
            className="h-full w-full object-cover"
          />
        </div>
      )}

      {/* Ringkasan */}
      <div className="mb-8 rounded-2xl bg-sky-50/70 border border-sky-100 p-5 text-slate-700 font-medium leading-relaxed">
        {article.summary}
      </div>

      {/* Konten Berita (Rich Text) */}
      <div
        className="article-prose mb-10"
        dangerouslySetInnerHTML={{ __html: article.content }}
      />

      {/* Share Buttons */}
      <div className="border-y border-slate-200 py-5 mb-12 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <ShareButtons title={article.title} slug={article.slug} />
        <Link
          href="/berita"
          className="inline-flex items-center gap-1.5 text-sm font-bold text-[#0F294A] hover:text-[#1E88E5]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Kembali ke Portal Berita</span>
        </Link>
      </div>

      {/* Artikel Terkait */}
      {related.length > 0 && (
        <section>
          <h2 className="text-2xl font-extrabold text-[#0F294A] mb-6">
            Artikel Terkait
          </h2>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
            {related.map((rel) => (
              <Card key={rel.id} className="overflow-hidden flex flex-col">
                <div className="h-36 bg-slate-100 overflow-hidden">
                  <img
                    src={
                      rel.thumbnail_url ||
                      "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=600&q=80"
                    }
                    alt={rel.title}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="p-4 flex-1 flex flex-col">
                  <h3 className="text-sm font-bold text-[#0F294A] line-clamp-2 hover:text-[#1E88E5]">
                    <Link href={`/berita/${rel.slug}`}>{rel.title}</Link>
                  </h3>
                  <span className="mt-auto pt-2 text-xs text-slate-400">
                    {formatDateIndo(rel.published_at || rel.created_at)}
                  </span>
                </div>
              </Card>
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
