import type { Metadata } from "next";
import { Mail, MapPin, Phone } from "lucide-react";
import {
  InstagramIcon,
  LinkedinIcon,
  YoutubeIcon,
} from "@/components/ui/SocialIcons";
import { getWebsiteSettings } from "@/lib/data";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Badge, Card } from "@/components/ui/primitives";
import { ContactForm } from "@/components/forms/ContactForm";
import { formatWhatsAppLink } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Kontak Kami",
  description:
    "Hubungi komunitas Gresik Mengajar melalui email, WhatsApp, media sosial, atau formulir pesan resmi.",
};

export default async function KontakPage() {
  const { data: settings } = await getWebsiteSettings();

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: "Kontak Kami" }]} />

      <div className="mb-12 max-w-3xl">
        <Badge variant="blue" className="mb-3">
          Hubungi Kami
        </Badge>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0F294A]">
          Kontak Komunitas Gresik Mengajar
        </h1>
        <p className="mt-3 text-lg text-slate-600">
          Ada pertanyaan mengenai program, pendaftaran relawan, atau ajakan
          kolaborasi? Tim kami siap mendengarkan.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        {/* Info Kontak & Maps */}
        <div className="lg:col-span-5 space-y-6">
          <Card className="p-6 space-y-5">
            <div className="flex items-start gap-3.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-50 text-[#F97316] shrink-0">
                <MapPin className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-[#0F294A]">
                  Alamat Komunitas
                </h2>
                <p className="text-sm text-slate-600 mt-0.5">
                  {settings.contact_address}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 text-[#1E88E5] shrink-0">
                <Mail className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-[#0F294A]">Email Resmi</h2>
                <a
                  href={`mailto:${settings.contact_email}`}
                  className="text-sm text-[#1E88E5] hover:underline mt-0.5 block"
                >
                  {settings.contact_email}
                </a>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 shrink-0">
                <Phone className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-[#0F294A]">WhatsApp</h2>
                <a
                  href={formatWhatsAppLink(settings.contact_whatsapp)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-emerald-600 font-semibold hover:underline mt-0.5 block"
                >
                  Chat Langsung via WhatsApp
                </a>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
                Media Sosial Resmi
              </h3>
              <div className="flex items-center gap-3">
                {settings.instagram_url && (
                  <a
                    href={settings.instagram_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-700 hover:bg-[#0F294A] hover:text-white transition"
                  >
                    <InstagramIcon className="h-4 w-4" />
                  </a>
                )}
                {settings.youtube_url && (
                  <a
                    href={settings.youtube_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-700 hover:bg-[#0F294A] hover:text-white transition"
                  >
                    <YoutubeIcon className="h-4 w-4" />
                  </a>
                )}
                {settings.linkedin_url && (
                  <a
                    href={settings.linkedin_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-700 hover:bg-[#0F294A] hover:text-white transition"
                  >
                    <LinkedinIcon className="h-4 w-4" />
                  </a>
                )}
              </div>
            </div>
          </Card>

          {settings.google_maps_embed && (
            <div className="overflow-hidden rounded-2xl border border-slate-200 shadow-sm h-64">
              <iframe
                src={settings.google_maps_embed}
                title="Peta Lokasi Gresik Mengajar"
                className="h-full w-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          )}
        </div>

        {/* Formulir Pesan */}
        <div className="lg:col-span-7">
          <Card className="p-6 sm:p-8 shadow-md">
            <h2 className="text-xl font-extrabold text-[#0F294A] mb-1">
              Kirim Pesan Langsung
            </h2>
            <p className="text-sm text-slate-500 mb-6">
              Pesan Anda akan langsung masuk ke Dashboard Administrator Gresik
              Mengajar.
            </p>
            <ContactForm />
          </Card>
        </div>
      </div>
    </div>
  );
}
