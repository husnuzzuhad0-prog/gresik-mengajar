import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  HeartHandshake,
  MapPin,
  Target,
  Users,
} from "lucide-react";
import { getProgramBySlug } from "@/lib/data";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Badge, Card } from "@/components/ui/primitives";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const { data: program } = await getProgramBySlug(slug);
  if (!program) return { title: "Program Tidak Ditemukan" };
  return {
    title: program.name,
    description: program.short_description,
  };
}

export default async function ProgramDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { data: program, isDemo } = await getProgramBySlug(slug);

  if (!program) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <Breadcrumbs
        items={[
          { label: "Program", href: "/program" },
          { label: program.name },
        ]}
      />

      <div className="mb-8">
        <div className="flex flex-wrap items-center gap-2 mb-3">
          <Badge variant="blue">
            {program.status === "active"
              ? "Program Aktif"
              : program.status === "upcoming"
              ? "Program Mendatang"
              : "Program Selesai"}
          </Badge>
          {isDemo && <Badge variant="demo">DATA DEMO</Badge>}
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0F294A]">
          {program.name}
        </h1>
      </div>

      <div className="mb-10 overflow-hidden rounded-3xl border border-slate-200 shadow-lg max-h-[440px]">
        <img
          src={
            program.cover_image_url ||
            "https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=1200&q=80"
          }
          alt={program.name}
          className="h-full w-full object-cover"
        />
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-8 space-y-8">
          <Card className="p-6 sm:p-8">
            <h2 className="text-xl font-bold text-[#0F294A] mb-3">
              Deskripsi Program
            </h2>
            <p className="text-slate-700 leading-relaxed whitespace-pre-line">
              {program.description}
            </p>
          </Card>

          <Card className="p-6 sm:p-8">
            <h2 className="flex items-center gap-2 text-xl font-bold text-[#0F294A] mb-3">
              <Target className="h-5 w-5 text-[#F97316]" />
              <span>Tujuan Program</span>
            </h2>
            <p className="text-slate-700 leading-relaxed whitespace-pre-line">
              {program.objectives}
            </p>
          </Card>

          {program.documentation_urls && program.documentation_urls.length > 0 && (
            <div>
              <h2 className="text-xl font-bold text-[#0F294A] mb-4">
                Dokumentasi Program
              </h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {program.documentation_urls.map((url, idx) => (
                  <div
                    key={idx}
                    className="aspect-video overflow-hidden rounded-2xl border border-slate-200"
                  >
                    <img
                      src={url}
                      alt={`Dokumentasi ${program.name} ${idx + 1}`}
                      className="h-full w-full object-cover"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <aside className="lg:col-span-4 space-y-6">
          <Card className="p-6 space-y-5 bg-slate-50/70">
            <h3 className="text-base font-bold text-[#0F294A]">
              Informasi Pelaksanaan
            </h3>
            <div className="space-y-4 text-sm">
              <div className="flex items-start gap-3">
                <Users className="h-5 w-5 text-[#1E88E5] shrink-0" />
                <div>
                  <div className="font-semibold text-slate-900">
                    Sasaran Penerima Manfaat
                  </div>
                  <div className="text-slate-600">{program.beneficiaries}</div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <MapPin className="h-5 w-5 text-[#F97316] shrink-0" />
                <div>
                  <div className="font-semibold text-slate-900">
                    Lokasi Kegiatan
                  </div>
                  <div className="text-slate-600">{program.location}</div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Calendar className="h-5 w-5 text-emerald-600 shrink-0" />
                <div>
                  <div className="font-semibold text-slate-900">
                    Jadwal Pelaksanaan
                  </div>
                  <div className="text-slate-600">{program.schedule}</div>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-200 space-y-3">
              <Link
                href="/relawan"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#F97316] px-4 py-3 text-sm font-bold text-white hover:bg-[#ea660a] transition-colors"
              >
                <HeartHandshake className="h-4 w-4" />
                <span>Daftar Jadi Relawan Program</span>
              </Link>
              <Link
                href="/program"
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Kembali ke Daftar Program</span>
              </Link>
            </div>
          </Card>
        </aside>
      </div>
    </div>
  );
}
