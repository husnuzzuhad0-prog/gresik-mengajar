import type { Metadata } from "next";
import Link from "next/link";
import { Calendar, Eye, Search, TrendingUp, User } from "lucide-react";
import { getNewsCategories, getPublishedNews } from "@/lib/data";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Badge, Card } from "@/components/ui/primitives";
import { formatDateIndo } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Berita dan Artikel",
  description:
    "Portal berita kegiatan, opini pendidikan, cerita relawan, dan pengumuman resmi Gresik Mengajar.",
};

export default async function BeritaPage({
  searchParams,
}: {
  searchParams: Promise<{ kategori?: string; q?: string }>;
}) {
  const { kategori, q } = await searchParams;
  const [categories, { data: newsList, isDemo }, { data: allNews }] =
    await Promise.all([
      getNewsCategories(),
      getPublishedNews({ categorySlug: kategori, search: q }),
      getPublishedNews(),
    ]);

  const popularNews = [...allNews]
    .sort((a, b) => (b.views_count || 0) - (a.views_count || 0))
    .slice(0, 4);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: "Berita & Artikel" }]} />

      <div className="mb-10 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 mb-3">
            <Badge variant="orange">Portal Media Komunitas</Badge>
            {isDemo && <Badge variant="demo">DATA DEMO</Badge>}
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0F294A]">
            Berita & Artikel Gresik Mengajar
          </h1>
          <p className="mt-2 text-slate-600 max-w-2xl">
            Liputan kegiatan lapangan, gagasan pendidikan, cerita inspiratif
            relawan, dan informasi resmi komunitas.
          </p>
        </div>

        {/* Form Pencarian Berita */}
        <form action="/berita" method="GET" className="w-full lg:w-80">
          {kategori && (
            <input type="hidden" name="kategori" value={kategori} />
          )}
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              name="q"
              defaultValue={q || ""}
              placeholder="Cari berita atau artikel..."
              className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm outline-none focus:border-[#1E88E5] focus:ring-2 focus:ring-[#1E88E5]/20"
            />
          </div>
        </form>
      </div>

      {/* Filter Kategori */}
      <div className="mb-10 flex flex-wrap items-center gap-2">
        <Link
          href={q ? `/berita?q=${encodeURIComponent(q)}` : "/berita"}
          className={`rounded-full px-4 py-2 text-xs font-bold transition-colors ${
            !kategori
              ? "bg-[#0F294A] text-white"
              : "bg-slate-100 text-slate-700 hover:bg-slate-200"
          }`}
        >
          Semua Kategori
        </Link>
        {categories.map((cat) => {
          const active = kategori === cat.slug;
          const href = q
            ? `/berita?kategori=${cat.slug}&q=${encodeURIComponent(q)}`
            : `/berita?kategori=${cat.slug}`;
          return (
            <Link
              key={cat.id}
              href={href}
              className={`rounded-full px-4 py-2 text-xs font-bold transition-colors ${
                active
                  ? "bg-[#1E88E5] text-white"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              {cat.name}
            </Link>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        {/* Daftar Berita */}
        <div className="lg:col-span-8">
          {newsList.length === 0 ? (
            <Card className="p-10 text-center">
              <p className="text-slate-600 font-medium">
                Belum ada berita ditemukan untuk filter ini.
              </p>
              <Link
                href="/berita"
                className="mt-4 inline-block text-sm font-bold text-[#1E88E5] hover:underline"
              >
                Lihat Semua Berita
              </Link>
            </Card>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              {newsList.map((item) => (
                <Card
                  key={item.id}
                  className="group overflow-hidden flex flex-col hover:shadow-lg"
                >
                  <Link
                    href={`/berita/${item.slug}`}
                    className="block h-48 overflow-hidden bg-slate-100"
                  >
                    <img
                      src={
                        item.thumbnail_url ||
                        "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=900&q=80"
                      }
                      alt={item.title}
                      className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </Link>
                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <Badge variant="blue" className="text-[11px]">
                        {item.category?.name || "Berita Kegiatan"}
                      </Badge>
                      <span className="text-xs text-slate-400 inline-flex items-center gap-1">
                        <Eye className="h-3.5 w-3.5" />
                        {item.views_count || 0}
                      </span>
                    </div>
                    <h2 className="text-lg font-bold text-[#0F294A] line-clamp-2 group-hover:text-[#1E88E5] transition-colors">
                      <Link href={`/berita/${item.slug}`}>{item.title}</Link>
                    </h2>
                    <p className="mt-2 text-sm text-slate-600 line-clamp-3 flex-1">
                      {item.summary}
                    </p>
                    <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1 truncate max-w-[55%]">
                        <User className="h-3.5 w-3.5 shrink-0" />
                        <span className="truncate">{item.author_name}</span>
                      </span>
                      <span className="inline-flex items-center gap-1 shrink-0">
                        <Calendar className="h-3.5 w-3.5" />
                        {formatDateIndo(item.published_at || item.created_at)}
                      </span>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* Sidebar: Berita Populer & Terbaru */}
        <aside className="lg:col-span-4 space-y-6">
          <Card className="p-6">
            <h3 className="flex items-center gap-2 text-base font-extrabold text-[#0F294A] mb-4">
              <TrendingUp className="h-4 w-4 text-[#F97316]" />
              <span>Berita Populer</span>
            </h3>
            <div className="divide-y divide-slate-100">
              {popularNews.map((pop, idx) => (
                <Link
                  key={pop.id}
                  href={`/berita/${pop.slug}`}
                  className="flex items-start gap-3 py-3 group"
                >
                  <span className="text-lg font-extrabold text-slate-300 group-hover:text-[#F97316] transition-colors">
                    0{idx + 1}
                  </span>
                  <div>
                    <h4 className="text-sm font-bold text-[#0F294A] line-clamp-2 group-hover:text-[#1E88E5]">
                      {pop.title}
                    </h4>
                    <span className="text-xs text-slate-400">
                      {formatDateIndo(pop.published_at || pop.created_at)}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </Card>

          <Card className="p-6 bg-gradient-to-br from-[#0F294A] to-[#1E88E5] text-white border-none">
            <h3 className="text-lg font-bold mb-2">
              Ingin Berbagi Cerita Relawan?
            </h3>
            <p className="text-xs text-sky-100 leading-relaxed mb-4">
              Bergabunglah bersama komunitas Gresik Mengajar dan tuliskan kisah
              inspiratif Anda di lapangan.
            </p>
            <Link
              href="/relawan"
              className="inline-block rounded-xl bg-[#F97316] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#ea660a] transition"
            >
              Daftar Menjadi Relawan
            </Link>
          </Card>
        </aside>
      </div>
    </div>
  );
}
