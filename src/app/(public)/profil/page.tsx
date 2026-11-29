import type { Metadata } from "next";
import {
  CheckCircle2,
  Compass,
  Heart,
  History,
  Target,
  Users,
} from "lucide-react";
import { getOrgMembers, getOrgProfile } from "@/lib/data";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Badge, Card } from "@/components/ui/primitives";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Profil Kami",
  description:
    "Mengenal sejarah, latar belakang, visi, misi, nilai, serta struktur organisasi dan pengurus komunitas Gresik Mengajar.",
};

export default async function ProfilPage() {
  const [{ data: profile, isDemo: profileDemo }, { data: members, isDemo: membersDemo }] =
    await Promise.all([getOrgProfile(), getOrgMembers()]);

  const founders = members.filter((m) => m.is_founder);
  const staff = members.filter((m) => !m.is_founder);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: "Profil Kami" }]} />

      {/* Header */}
      <div className="mb-12 max-w-3xl">
        <div className="flex items-center gap-2 mb-3">
          <Badge variant="blue">Tentang Gresik Mengajar</Badge>
          {profileDemo && <Badge variant="demo">DATA DEMO</Badge>}
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0F294A] tracking-tight">
          Mengenal Komunitas Gresik Mengajar
        </h1>
        <p className="mt-3 text-lg text-slate-600 leading-relaxed">
          {profile.background}
        </p>
      </div>

      {/* Cover Image */}
      {profile.cover_image_url && (
        <div className="mb-14 overflow-hidden rounded-3xl shadow-lg border border-slate-200 max-h-[420px]">
          <img
            src={profile.cover_image_url}
            alt="Kegiatan Gresik Mengajar"
            className="h-full w-full object-cover"
          />
        </div>
      )}

      {/* Sejarah */}
      <section className="mb-16 grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
        <div className="lg:col-span-4">
          <div className="inline-flex items-center gap-2 rounded-xl bg-sky-50 px-3.5 py-2 text-sm font-bold text-[#1E88E5] mb-3">
            <History className="h-4 w-4" />
            <span>Sejarah & Latar Belakang</span>
          </div>
          <h2 className="text-2xl font-extrabold text-[#0F294A]">
            Perjalanan Gerakan Pendidikan di Gresik
          </h2>
        </div>
        <Card className="lg:col-span-8 p-6 sm:p-8">
          <p className="text-slate-700 leading-relaxed whitespace-pre-line">
            {profile.history}
          </p>
        </Card>
      </section>

      {/* Visi & Misi */}
      <section className="mb-16 grid grid-cols-1 gap-8 lg:grid-cols-2">
        <Card className="p-8 bg-gradient-to-br from-[#0F294A] to-[#163a66] text-white border-none">
          <div className="inline-flex items-center gap-2 rounded-xl bg-white/10 px-3.5 py-2 text-sm font-bold text-sky-200 mb-4">
            <Compass className="h-4 w-4 text-[#F97316]" />
            <span>Visi Organisasi</span>
          </div>
          <p className="text-lg sm:text-xl font-semibold leading-relaxed text-white">
            &ldquo;{profile.vision}&rdquo;
          </p>
        </Card>

        <Card className="p-8">
          <div className="inline-flex items-center gap-2 rounded-xl bg-orange-50 px-3.5 py-2 text-sm font-bold text-[#F97316] mb-4">
            <Target className="h-4 w-4" />
            <span>Misi Organisasi</span>
          </div>
          <ul className="space-y-3">
            {profile.mission.map((m, idx) => (
              <li key={idx} className="flex items-start gap-3 text-slate-700">
                <CheckCircle2 className="h-5 w-5 text-[#1E88E5] shrink-0 mt-0.5" />
                <span className="leading-relaxed">{m}</span>
              </li>
            ))}
          </ul>
        </Card>
      </section>

      {/* Tujuan & Nilai */}
      <section className="mb-16">
        <div className="mb-8">
          <div className="inline-flex items-center gap-2 rounded-xl bg-sky-50 px-3.5 py-2 text-sm font-bold text-[#1E88E5] mb-3">
            <Heart className="h-4 w-4" />
            <span>Nilai-Nilai Komunitas & Tujuan</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F294A]">
            Prinsip yang Kami Pegang
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 mb-10">
          {profile.core_values.map((val, idx) => (
            <Card key={idx} className="p-6 hover:shadow-md">
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-orange-50 text-[#F97316] font-extrabold">
                0{idx + 1}
              </div>
              <h3 className="text-base font-bold text-[#0F294A]">
                {val.title}
              </h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                {val.description}
              </p>
            </Card>
          ))}
        </div>

        {profile.objectives && profile.objectives.length > 0 && (
          <Card className="p-6 sm:p-8 bg-slate-50/70">
            <h3 className="text-lg font-bold text-[#0F294A] mb-4">
              Tujuan Strategis Organisasi
            </h3>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
              {profile.objectives.map((obj, idx) => (
                <div
                  key={idx}
                  className="rounded-xl bg-white p-4 border border-slate-200 text-sm text-slate-700"
                >
                  {obj}
                </div>
              ))}
            </div>
          </Card>
        )}
      </section>

      {/* Struktur Organisasi & Pengurus */}
      <section className="mb-16">
        <div className="flex items-center justify-between flex-wrap gap-3 mb-8">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Badge variant="blue">
                <Users className="h-3.5 w-3.5" />
                <span>Struktur Organisasi</span>
              </Badge>
              {membersDemo && <Badge variant="demo">DATA DEMO</Badge>}
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F294A]">
              Pendiri & Pengurus Komunitas
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {[...founders, ...staff].map((member) => (
            <Card key={member.id} className="overflow-hidden flex flex-col">
              <div className="aspect-[4/3] w-full bg-gradient-to-br from-[#0F294A] to-[#1E88E5] flex items-center justify-center relative">
                {member.photo_url ? (
                  <img
                    src={member.photo_url}
                    alt={member.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span className="text-4xl font-extrabold text-white/90">
                    {member.name.replace("[DEMO] ", "").charAt(0)}
                  </span>
                )}
                {member.is_founder && (
                  <span className="absolute top-3 left-3 rounded-full bg-[#F97316] px-2.5 py-0.5 text-[11px] font-bold text-white">
                    Pendiri
                  </span>
                )}
              </div>
              <div className="p-5 flex-1 flex flex-col">
                <span className="text-xs font-semibold text-[#1E88E5]">
                  {member.division}
                </span>
                <h3 className="mt-1 text-base font-bold text-[#0F294A]">
                  {member.name}
                </h3>
                <p className="text-xs font-medium text-slate-500">
                  {member.position}
                </p>
                {member.bio && (
                  <p className="mt-3 text-xs text-slate-600 leading-relaxed">
                    {member.bio}
                  </p>
                )}
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* Foto Kegiatan Organisasi */}
      {profile.activity_images && profile.activity_images.length > 0 && (
        <section>
          <h2 className="text-2xl font-extrabold text-[#0F294A] mb-6">
            Foto Kegiatan Organisasi
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {profile.activity_images.map((img, idx) => (
              <div
                key={idx}
                className="aspect-video overflow-hidden rounded-2xl border border-slate-200 bg-slate-100"
              >
                <img
                  src={img}
                  alt={`Kegiatan Organisasi ${idx + 1}`}
                  className="h-full w-full object-cover hover:scale-105 transition-transform duration-500"
                />
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
