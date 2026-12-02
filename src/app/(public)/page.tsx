import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Calendar,
  Handshake,
  HeartHandshake,
  MapPin,
  Sparkles,
  Users,
  GraduationCap,
  Award,
  AlertCircle,
} from "lucide-react";
import {
  getActiveTestimonials,
  getGalleryData,
  getPublishedNews,
  getPrograms,
  getWebsiteSettings,
} from "@/lib/data";
import { HeroSlider } from "@/components/home/HeroSlider";
import { TestimonialSlider } from "@/components/home/TestimonialSlider";
import { FaqAccordion } from "@/components/home/FaqAccordion";
import { Badge, Card } from "@/components/ui/primitives";
import { formatDateIndo } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [
    { data: settings, isDemo: settingsDemo },
    { data: programs, isDemo: programsDemo },
    { data: newsList, isDemo: newsDemo },
    { items: galleryItems, isDemo: galleryDemo },
    { data: testimonials, isDemo: testimonialsDemo },
  ] = await Promise.all([
    getWebsiteSettings(),
    getPrograms(true),
    getPublishedNews({ limit: 3 }),
    getGalleryData(),
    getActiveTestimonials(),
  ]);

  const stats = [
    {
      label: "Relawan Terlibat",
      value: settings.stats_volunteers,
      icon: Users,
      suffix: "+",
    },
    {
      label: "Program Pendidikan",
      value: settings.stats_programs,
      icon: BookOpen,
      suffix: "",
    },
    {
      label: "Kegiatan Terlaksana",
      value: settings.stats_activities,
      icon: Sparkles,
      suffix: "+",
    },
    {
      label: "Mitra Kolaborasi",
      value: settings.stats_partners,
      icon: Handshake,
      suffix: "+",
    },
    {
      label: "Penerima Manfaat",
      value: settings.stats_beneficiaries,
      icon: GraduationCap,
      suffix: "+",
    },
  ];

  return (
    <div>
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#0F294A] via-[#123560] to-[#1E88E5] text-white">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(249,115,22,0.18),transparent_45%)]" />
        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-xs font-semibold tracking-wide text-sky-200 backdrop-blur-xs border border-white/15">
                <Award className="h-3.5 w-3.5 text-[#F97316]" />
                <span>{settings.tagline}</span>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold leading-[1.15] tracking-tight">
                {settings.hero_title}
              </h1>

              <p className="text-base sm:text-lg text-sky-100/90 leading-relaxed max-w-2xl">
                {settings.hero_subtitle}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  href="/profil"
                  className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-[#0F294A] shadow-md hover:bg-sky-50 transition-all"
                >
                  <span>{settings.cta_primary_text || "Kenali Kami"}</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/program"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#1E88E5] border border-white/25 px-5 py-3 text-sm font-bold text-white shadow-md hover:bg-[#1976D2] transition-all"
                >
                  <span>{settings.cta_secondary_text || "Lihat Program"}</span>
                </Link>
                <Link
                  href="/relawan"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#F97316] px-5 py-3 text-sm font-bold text-white shadow-md hover:bg-[#ea660a] transition-all"
                >
                  <HeartHandshake className="h-4 w-4" />
                  <span>
                    {settings.cta_volunteer_text || "Bergabung Menjadi Relawan"}
                  </span>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <HeroSlider images={settings.hero_banners} />
            </div>
          </div>
        </div>
      </section>

      {/* 2. STATISTIK KOMUNITAS */}
      {(settings.show_stats_section ?? true) && (
      <section className="relative -mt-8 z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xl">
          {(settingsDemo || settings.is_demo_stats) && (
            <div className="mb-5 flex items-center justify-between flex-wrap gap-2 rounded-xl bg-amber-50 border border-amber-200 px-4 py-2 text-xs text-amber-800">
              <span className="inline-flex items-center gap-1.5 font-semibold">
                <AlertCircle className="h-4 w-4 text-amber-600" />
                [DEMO] Statistik di bawah ini adalah data contoh awal. Admin dapat memperbarui angka asli melalui menu Pengaturan Website.
              </span>
            </div>
          )}
          <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-5">
            {stats.map((stat) => {
              const Icon = stat.icon;
              return (
                <div
                  key={stat.label}
                  className="flex flex-col items-center text-center p-2"
                >
                  <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-50 text-[#1E88E5]">
                    <Icon className="h-6 w-6" />
                  </div>
                  <div className="text-2xl sm:text-3xl font-extrabold text-[#0F294A]">
                    {stat.value.toLocaleString("id-ID")}
                    {stat.suffix}
                  </div>
                  <div className="mt-1 text-xs sm:text-sm font-medium text-slate-500">
                    {stat.label}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
      )}

      {/* 3. PROGRAM UNGGULAN */}
      {(settings.show_programs_section ?? true) && (
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Badge variant="blue">Program Unggulan</Badge>
              {programsDemo && <Badge variant="demo">DATA DEMO</Badge>}
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F294A]">
              Aksi Nyata untuk Pendidikan Gresik
            </h2>
            <p className="mt-2 text-slate-600 max-w-2xl">
              Program kolaboratif yang dirancang untuk mendampingi siswa, guru,
              dan komunitas belajar di berbagai wilayah Kabupaten Gresik.
            </p>
          </div>
          <Link
            href="/program"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[#1E88E5] hover:text-[#0F294A] shrink-0"
          >
            <span>Semua Program</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {programs.slice(0, 3).map((program) => (
            <Card
              key={program.id}
              className="group overflow-hidden flex flex-col hover:shadow-lg hover:-translate-y-1"
            >
              <div className="relative h-52 w-full overflow-hidden bg-slate-100">
                <img
                  src={
                    program.cover_image_url ||
                    "https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=900&q=80"
                  }
                  alt={program.name}
                  className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <span className="absolute top-3 left-3 rounded-full bg-[#0F294A]/85 backdrop-blur-xs px-3 py-1 text-xs font-semibold text-white">
                  {program.status === "active"
                    ? "Sedang Berjalan"
                    : program.status === "upcoming"
                    ? "Akan Datang"
                    : "Selesai"}
                </span>
              </div>
              <div className="flex flex-1 flex-col p-6">
                <h3 className="text-lg font-bold text-[#0F294A] group-hover:text-[#1E88E5] transition-colors">
                  {program.name}
                </h3>
                <p className="mt-2 text-sm text-slate-600 line-clamp-3 flex-1">
                  {program.short_description}
                </p>
                <div className="mt-4 pt-4 border-t border-slate-100 space-y-1.5 text-xs text-slate-500">
                  <div className="flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-[#F97316]" />
                    <span className="line-clamp-1">{program.location}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 text-[#1E88E5]" />
                    <span className="line-clamp-1">{program.schedule}</span>
                  </div>
                </div>
                <Link
                  href={`/program/${program.slug}`}
                  className="mt-5 inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-50 px-4 py-2.5 text-sm font-bold text-[#0F294A] hover:bg-[#0F294A] hover:text-white transition-colors"
                >
                  <span>Detail Program</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </Card>
          ))}
        </div>
      </section>
      )}

      {/* 4. BERITA TERBARU */}
      {(settings.show_news_section ?? true) && (
      <section className="bg-slate-50/80 border-y border-slate-100 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Badge variant="orange">Berita & Artikel</Badge>
                {newsDemo && <Badge variant="demo">DATA DEMO</Badge>}
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F294A]">
                Kabar Terbaru dari Gresik Mengajar
              </h2>
            </div>
            <Link
              href="/berita"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-[#1E88E5] hover:text-[#0F294A]"
            >
              <span>Portal Berita</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {newsList.map((item) => (
              <Card
                key={item.id}
                className="group overflow-hidden flex flex-col hover:shadow-lg"
              >
                <div className="h-48 w-full overflow-hidden bg-slate-100">
                  <img
                    src={
                      item.thumbnail_url ||
                      "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=900&q=80"
                    }
                    alt={item.title}
                    className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500 mb-2">
                    <span className="font-semibold text-[#1E88E5]">
                      {item.category?.name || "Berita Kegiatan"}
                    </span>
                    <span>{formatDateIndo(item.published_at || item.created_at)}</span>
                  </div>
                  <h3 className="text-lg font-bold text-[#0F294A] line-clamp-2 group-hover:text-[#1E88E5] transition-colors">
                    <Link href={`/berita/${item.slug}`}>{item.title}</Link>
                  </h3>
                  <p className="mt-2 text-sm text-slate-600 line-clamp-3 flex-1">
                    {item.summary}
                  </p>
                  <Link
                    href={`/berita/${item.slug}`}
                    className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-[#F97316] hover:underline"
                  >
                    <span>Baca Selengkapnya</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>
      )}

      {/* 5. DOKUMENTASI KEGIATAN */}
      {(settings.show_gallery_section ?? true) && (
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Badge variant="blue">Galeri Dokumentasi</Badge>
              {galleryDemo && <Badge variant="demo">DATA DEMO</Badge>}
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F294A]">
              Jejak Langkah di Lapangan
            </h2>
          </div>
          <Link
            href="/dokumentasi"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[#1E88E5] hover:text-[#0F294A]"
          >
            <span>Lihat Semua Dokumentasi</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {galleryItems.slice(0, 4).map((item) => (
            <Link
              key={item.id}
              href="/dokumentasi"
              className="group relative aspect-square overflow-hidden rounded-2xl bg-slate-100 shadow-sm"
            >
              <img
                src={item.media_url}
                alt={item.caption || "Dokumentasi Gresik Mengajar"}
                className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0F294A]/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-4">
                <p className="text-xs font-medium text-white line-clamp-2">
                  {item.caption}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>
      )}

      {/* 6. TESTIMONI INTERAKTIF (SUARA RELAWAN & MITRA) */}
      {(settings.show_testimonials_section ?? true) && (
      <section className="bg-[#0F294A] text-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-10">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Badge variant="orange">Suara Relawan & Mitra</Badge>
                {testimonialsDemo && <Badge variant="demo">DATA DEMO</Badge>}
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold">
                Cerita & Testimoni Penggerak
              </h2>
            </div>
          </div>
          <TestimonialSlider testimonials={testimonials} />
        </div>
      </section>
      )}

      {/* 7. FAQ INTERAKTIF */}
      {(settings.show_faq_section ?? true) && settings.faqs && settings.faqs.length > 0 && (
        <section className="mx-auto max-w-4xl px-4 pt-16 sm:px-6 lg:px-8">
          <div className="text-center mb-8">
            <Badge variant="blue" className="mb-2">
              Tanya Jawab
            </Badge>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F294A]">
              Pertanyaan yang Sering Diajukan
            </h2>
          </div>
          <FaqAccordion faqs={settings.faqs} />
        </section>
      )}

      {/* 8. AJAKAN KOLABORASI */}
      {(settings.show_collab_section ?? true) && (
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-gradient-to-r from-[#1E88E5] to-[#0F294A] p-8 sm:p-12 text-white shadow-xl flex flex-col lg:flex-row items-center justify-between gap-8">
          <div className="max-w-2xl space-y-3 text-center lg:text-left">
            <h2 className="text-2xl sm:text-3xl font-extrabold">
              {settings.collab_title ||
                "Mari Berkolaborasi untuk Pendidikan Gresik"}
            </h2>
            <p className="text-sky-100 leading-relaxed">
              {settings.collab_description ||
                "Apakah Anda seorang pemuda yang ingin berbagi ilmu sebagai relawan, atau sekolah, perusahaan, dan lembaga yang ingin menjalin kemitraan? Mari bergerak bersama."}
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-3 shrink-0">
            <Link
              href="/relawan"
              className="rounded-xl bg-[#F97316] px-6 py-3.5 text-sm font-bold text-white shadow-md hover:bg-[#ea660a] transition-colors"
            >
              Daftar Relawan
            </Link>
            <Link
              href="/kemitraan"
              className="rounded-xl bg-white px-6 py-3.5 text-sm font-bold text-[#0F294A] shadow-md hover:bg-sky-50 transition-colors"
            >
              Ajukan Kemitraan
            </Link>
          </div>
        </div>
      </section>
      )}
    </div>
  );
}
