import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Calendar, MapPin, Target, Users } from "lucide-react";
import { getPrograms } from "@/lib/data";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Badge, Card } from "@/components/ui/primitives";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Program Pendidikan & Sosial",
  description:
    "Daftar program pendidikan, literasi, dan pengabdian masyarakat komunitas Gresik Mengajar.",
};

export default async function ProgramListPage() {
  const { data: programs, isDemo } = await getPrograms(false);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: "Program" }]} />

      <div className="mb-12 max-w-3xl">
        <div className="flex items-center gap-2 mb-3">
          <Badge variant="blue">Program Komunitas</Badge>
          {isDemo && <Badge variant="demo">DATA DEMO</Badge>}
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0F294A]">
          Program Pendidikan & Sosial
        </h1>
        <p className="mt-3 text-lg text-slate-600">
          Berbagai inisiatif pembelajaran, literasi, dan pemberdayaan masyarakat
          yang dijalankan oleh relawan Gresik Mengajar.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
        {programs.map((program) => (
          <Card
            key={program.id}
            className="group overflow-hidden flex flex-col hover:shadow-xl transition-all"
          >
            <div className="relative h-56 w-full overflow-hidden bg-slate-100">
              <img
                src={
                  program.cover_image_url ||
                  "https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=900&q=80"
                }
                alt={program.name}
                className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <span
                className={`absolute top-3 left-3 rounded-full px-3 py-1 text-xs font-bold text-white ${
                  program.status === "active"
                    ? "bg-emerald-600"
                    : program.status === "upcoming"
                    ? "bg-[#F97316]"
                    : "bg-slate-600"
                }`}
              >
                {program.status === "active"
                  ? "Aktif Berjalan"
                  : program.status === "upcoming"
                  ? "Segera Hadir"
                  : "Selesai"}
              </span>
            </div>

            <div className="flex flex-1 flex-col p-6">
              <h2 className="text-xl font-bold text-[#0F294A] group-hover:text-[#1E88E5] transition-colors">
                {program.name}
              </h2>
              <p className="mt-2.5 text-sm text-slate-600 leading-relaxed flex-1">
                {program.short_description}
              </p>

              <div className="mt-5 space-y-2 border-t border-slate-100 pt-4 text-xs text-slate-600">
                <div className="flex items-start gap-2">
                  <Users className="h-4 w-4 text-[#1E88E5] shrink-0" />
                  <span>{program.beneficiaries}</span>
                </div>
                <div className="flex items-start gap-2">
                  <MapPin className="h-4 w-4 text-[#F97316] shrink-0" />
                  <span>{program.location}</span>
                </div>
                <div className="flex items-start gap-2">
                  <Calendar className="h-4 w-4 text-emerald-600 shrink-0" />
                  <span>{program.schedule}</span>
                </div>
              </div>

              <Link
                href={`/program/${program.slug}`}
                className="mt-6 inline-flex items-center justify-center gap-2 rounded-xl bg-[#0F294A] px-4 py-3 text-sm font-bold text-white hover:bg-[#1E88E5] transition-colors"
              >
                <span>Lihat Detail Program</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
