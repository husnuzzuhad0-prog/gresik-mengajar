import type { Metadata } from "next";
import { Award, CheckCircle2, HeartHandshake, Sparkles } from "lucide-react";
import { getWebsiteSettings } from "@/lib/data";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Badge, Card } from "@/components/ui/primitives";
import { VolunteerForm } from "@/components/forms/VolunteerForm";
import { FaqAccordion } from "@/components/home/FaqAccordion";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Bergabung Menjadi Relawan",
  description:
    "Informasi syarat, manfaat, dan formulir pendaftaran relawan pengajar serta pegiat sosial Gresik Mengajar.",
};

export default async function RelawanPage() {
  const { data: settings } = await getWebsiteSettings();
  const requirements = settings.volunteer_requirements || [];
  const benefits = settings.volunteer_benefits || [];

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: "Relawan" }]} />

      <div className="mb-12 max-w-3xl">
        <Badge variant="orange" className="mb-3">
          <HeartHandshake className="h-3.5 w-3.5" />
          <span>Pendaftaran Relawan</span>
        </Badge>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0F294A]">
          {settings.volunteer_page_title ||
            "Jadilah Bagian dari Penggerak Pendidikan Gresik"}
        </h1>
        <p className="mt-3 text-lg text-slate-600">
          {settings.volunteer_page_subtitle ||
            "Satu langkah kepedulian Anda hari ini dapat menyalakan semangat belajar ratusan anak di Kabupaten Gresik."}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 items-start">
        {/* Info Syarat & Manfaat */}
        <div className="lg:col-span-5 space-y-6">
          <Card className="p-6 sm:p-8">
            <h2 className="flex items-center gap-2 text-lg font-extrabold text-[#0F294A] mb-4">
              <Sparkles className="h-5 w-5 text-[#1E88E5]" />
              <span>Persyaratan Bergabung</span>
            </h2>
            <ul className="space-y-3 text-sm text-slate-700">
              {requirements.map((req, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-[#1E88E5] shrink-0 mt-0.5" />
                  <span>{req}</span>
                </li>
              ))}
            </ul>
          </Card>

          <Card className="p-6 sm:p-8 bg-gradient-to-br from-[#0F294A] to-[#163a66] text-white border-none">
            <h2 className="flex items-center gap-2 text-lg font-extrabold mb-4">
              <Award className="h-5 w-5 text-[#F97316]" />
              <span>Manfaat Menjadi Relawan</span>
            </h2>
            <ul className="space-y-3 text-sm text-sky-100">
              {benefits.map((ben, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-[#F97316] shrink-0 mt-0.5" />
                  <span>{ben}</span>
                </li>
              ))}
            </ul>
          </Card>
        </div>

        {/* Formulir Pendaftaran */}
        <div className="lg:col-span-7 space-y-8">
          <Card className="p-6 sm:p-8 shadow-md">
            <h2 className="text-xl font-extrabold text-[#0F294A] mb-1">
              Formulir Pendaftaran Relawan
            </h2>
            <p className="text-sm text-slate-500 mb-6">
              Lengkapi data diri Anda di bawah ini. Tim kami akan menghubungi Anda
              melalui WhatsApp atau email.
            </p>
            <VolunteerForm />
          </Card>

          {settings.faqs && settings.faqs.length > 0 && (
            <div>
              <h2 className="text-lg font-extrabold text-[#0F294A] mb-3">
                Pertanyaan Umum Seputar Relawan
              </h2>
              <FaqAccordion faqs={settings.faqs} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
