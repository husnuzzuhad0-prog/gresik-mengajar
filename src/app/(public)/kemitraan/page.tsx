import type { Metadata } from "next";
import { Building2, Handshake } from "lucide-react";
import { getActivePartnerships, getWebsiteSettings } from "@/lib/data";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Badge, Card } from "@/components/ui/primitives";
import { PartnershipForm } from "@/components/forms/PartnershipForm";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Kemitraan & Kolaborasi",
  description:
    "Daftar mitra resmi dan formulir pengajuan kerja sama dengan komunitas Gresik Mengajar.",
};

export default async function KemitraanPage() {
  const [{ data: partners, isDemo }, { data: settings }] = await Promise.all([
    getActivePartnerships(),
    getWebsiteSettings(),
  ]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: "Kemitraan" }]} />

      <div className="mb-12 max-w-3xl">
        <div className="flex items-center gap-2 mb-3">
          <Badge variant="blue">
            <Handshake className="h-3.5 w-3.5" />
            <span>Sinergi Kebaikan</span>
          </Badge>
          {isDemo && <Badge variant="demo">DATA DEMO</Badge>}
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0F294A]">
          {settings.partnership_page_title || "Kemitraan & Kolaborasi Strategis"}
        </h1>
        <p className="mt-3 text-lg text-slate-600">
          {settings.partnership_page_subtitle ||
            "Gresik Mengajar membuka ruang kolaborasi bersama sekolah, pemerintah daerah, dunia usaha (CSR), dan lembaga sosial untuk memperluas dampak pendidikan di Kabupaten Gresik."}
        </p>
      </div>

      {/* Daftar Mitra */}
      <section className="mb-16">
        <h2 className="text-2xl font-extrabold text-[#0F294A] mb-6">
          Mitra Kolaborasi Kami
        </h2>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {partners.map((partner) => (
            <Card key={partner.id} className="p-6 flex flex-col">
              <div className="flex items-center gap-4 mb-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-sky-50 border border-sky-100 overflow-hidden shrink-0">
                  {partner.logo_url ? (
                    <img
                      src={partner.logo_url}
                      alt={partner.partner_name}
                      className="h-full w-full object-contain p-1.5"
                    />
                  ) : (
                    <Building2 className="h-7 w-7 text-[#1E88E5]" />
                  )}
                </div>
                <div>
                  <span className="text-xs font-bold text-[#F97316]">
                    {partner.partner_type}
                  </span>
                  <h3 className="text-base font-bold text-[#0F294A]">
                    {partner.partner_name}
                  </h3>
                </div>
              </div>
              <p className="text-sm text-slate-600 leading-relaxed flex-1">
                {partner.profile_description}
              </p>
            </Card>
          ))}
        </div>
      </section>

      {/* Formulir Pengajuan Kemitraan */}
      <section>
        <Card className="p-6 sm:p-10 shadow-md max-w-4xl mx-auto">
          <div className="mb-6">
            <h2 className="text-2xl font-extrabold text-[#0F294A]">
              Formulir Pengajuan Kemitraan
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Tertarik berkolaborasi dengan Gresik Mengajar? Isi formulir di
              bawah ini dan tim kemitraan kami akan segera menindaklanjuti.
            </p>
          </div>
          <PartnershipForm />
        </Card>
      </section>
    </div>
  );
}
