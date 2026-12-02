import Link from "next/link";
import {
  BookOpen,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
} from "lucide-react";
import {
  InstagramIcon,
  LinkedinIcon,
  YoutubeIcon,
} from "@/components/ui/SocialIcons";
import type { WebsiteSettings } from "@/types/database";
import { formatWhatsAppLink } from "@/lib/utils";

export function Footer({ settings }: { settings: WebsiteSettings }) {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-[#0F294A] text-slate-200 mt-auto">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Kolom 1: Identitas */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#1E88E5] text-white">
                <BookOpen className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-lg font-extrabold tracking-tight text-white">
                  {settings.site_name}
                </h3>
                <p className="text-xs text-sky-300">
                  Komunitas Sosial & Pendidikan
                </p>
              </div>
            </div>
            <p className="text-sm leading-relaxed text-slate-300">
              {settings.footer_description}
            </p>
            <div className="flex items-center gap-3 pt-1">
              {settings.instagram_url && (
                <a
                  href={settings.instagram_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram Gresik Mengajar"
                  className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 text-white hover:bg-[#F97316] transition-colors"
                >
                  <InstagramIcon className="h-4 w-4" />
                </a>
              )}
              {settings.youtube_url && (
                <a
                  href={settings.youtube_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="YouTube Gresik Mengajar"
                  className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 text-white hover:bg-[#F97316] transition-colors"
                >
                  <YoutubeIcon className="h-4 w-4" />
                </a>
              )}
              {settings.linkedin_url && (
                <a
                  href={settings.linkedin_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="LinkedIn Gresik Mengajar"
                  className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 text-white hover:bg-[#F97316] transition-colors"
                >
                  <LinkedinIcon className="h-4 w-4" />
                </a>
              )}
            </div>
          </div>

          {/* Kolom 2: Navigasi */}
          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-white mb-4">
              Navigasi
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/" className="hover:text-[#F97316] transition-colors">
                  Beranda
                </Link>
              </li>
              <li>
                <Link
                  href="/profil"
                  className="hover:text-[#F97316] transition-colors"
                >
                  Profil Kami
                </Link>
              </li>
              <li>
                <Link
                  href="/program"
                  className="hover:text-[#F97316] transition-colors"
                >
                  Program Pendidikan
                </Link>
              </li>
              <li>
                <Link
                  href="/berita"
                  className="hover:text-[#F97316] transition-colors"
                >
                  Berita & Artikel
                </Link>
              </li>
              <li>
                <Link
                  href="/dokumentasi"
                  className="hover:text-[#F97316] transition-colors"
                >
                  Galeri Dokumentasi
                </Link>
              </li>
            </ul>
          </div>

          {/* Kolom 3: Kolaborasi */}
          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-white mb-4">
              Kolaborasi
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link
                  href="/relawan"
                  className="hover:text-[#F97316] transition-colors"
                >
                  Daftar Menjadi Relawan
                </Link>
              </li>
              <li>
                <Link
                  href="/kemitraan"
                  className="hover:text-[#F97316] transition-colors"
                >
                  Pengajuan Kemitraan
                </Link>
              </li>
              <li>
                <Link
                  href="/kontak"
                  className="hover:text-[#F97316] transition-colors"
                >
                  Hubungi Kami
                </Link>
              </li>
              <li>
                <Link
                  href="/download-apk"
                  className="hover:text-[#F97316] transition-colors"
                >
                  Download APK Ponsel
                </Link>
              </li>
              <li>
                <Link
                  href="/admin/staff-login"
                  className="inline-flex items-center gap-1.5 text-sky-300 hover:text-white transition-colors"
                >
                  <ShieldCheck className="h-3.5 w-3.5" />
                  <span>Login Kontributor / Pengurus</span>
                </Link>
              </li>
              <li>
                <Link
                  href="/admin"
                  className="inline-flex items-center gap-1.5 text-sky-300 hover:text-white transition-colors"
                >
                  <ShieldCheck className="h-3.5 w-3.5" />
                  <span>Portal Super Admin</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Kolom 4: Kontak */}
          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-white mb-4">
              Kontak Komunitas
            </h4>
            <ul className="space-y-3 text-sm text-slate-300">
              <li className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 text-[#F97316] shrink-0 mt-0.5" />
                <span>{settings.contact_address}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 text-[#F97316] shrink-0" />
                <a
                  href={`mailto:${settings.contact_email}`}
                  className="hover:text-white transition-colors"
                >
                  {settings.contact_email}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 text-[#F97316] shrink-0" />
                <a
                  href={formatWhatsAppLink(
                    settings.contact_whatsapp,
                    "Halo Gresik Mengajar, saya ingin bertanya mengenai..."
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors"
                >
                  WhatsApp Resmi
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 border-t border-white/10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>
            &copy; {year} {settings.site_name}. Seluruh hak cipta dilindungi.
          </p>
          <p>Kabupaten Gresik, Jawa Timur, Indonesia</p>
        </div>
      </div>
    </footer>
  );
}
