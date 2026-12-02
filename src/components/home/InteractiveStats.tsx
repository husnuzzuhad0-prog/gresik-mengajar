"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  GraduationCap,
  Handshake,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import type { WebsiteSettings } from "@/types/database";

interface StatDetail {
  id: string;
  label: string;
  value: number;
  suffix: string;
  iconName: "users" | "book" | "sparkles" | "handshake" | "grad";
  description: string;
  highlights: string[];
  ctaLabel: string;
  ctaHref: string;
}

export function InteractiveStats({ settings }: { settings: WebsiteSettings }) {
  const [activeStat, setActiveStat] = useState<StatDetail | null>(null);

  const stats: StatDetail[] = [
    {
      id: "volunteers",
      label: "Relawan Terlibat",
      value: settings.stats_volunteers,
      suffix: "+",
      iconName: "users",
      description:
        "Pemuda, mahasiswa, guru, dan profesional di Kabupaten Gresik yang aktif mendampingi anak-anak belajar.",
      highlights: [
        "Terdiri dari 4 divisi utama: Pendidikan, Kerelawanan, Media, dan Kemitraan.",
        "Setiap relawan aktif memiliki ID resmi (GM-YYYY-XXXX) dan tercatat di direktori publik.",
      ],
      ctaLabel: "Lihat Direktori Relawan",
      ctaHref: "/direktori-relawan",
    },
    {
      id: "programs",
      label: "Program Pendidikan",
      value: settings.stats_programs,
      suffix: "",
      iconName: "book",
      description:
        "Inisiatif pembelajaran terstruktur mulai dari Kelas Inspirasi, Pojok Baca Pesisir, hingga Sahabat Belajar.",
      highlights: [
        "Menjangkau wilayah pedesaan, pesisir, hingga perkotaan di Kabupaten Gresik.",
        "Terbuka untuk diikuti relawan aktif maupun kolaborasi sekolah mitra.",
      ],
      ctaLabel: "Jelajahi Program",
      ctaHref: "/program",
    },
    {
      id: "activities",
      label: "Kegiatan Terlaksana",
      value: settings.stats_activities,
      suffix: "+",
      iconName: "sparkles",
      description:
        "Sesi belajar mengajar, pendampingan literasi, dongeng interaktif, dan bakti sosial pendidikan yang telah berjalan.",
      highlights: [
        "Seluruh kegiatan terdokumentasi rapi dalam album foto dan berita kegiatan.",
        "Jadwal kegiatan mendatang dapat dipantau langsung melalui Portal Relawan.",
      ],
      ctaLabel: "Lihat Dokumentasi Kegiatan",
      ctaHref: "/dokumentasi",
    },
    {
      id: "partners",
      label: "Mitra Kolaborasi",
      value: settings.stats_partners,
      suffix: "+",
      iconName: "handshake",
      description:
        "Sinergi bersama sekolah dasar, taman baca masyarakat, komunitas literasi, pemerintah desa, dan mitra CSR.",
      highlights: [
        "Kolaborasi pengadaan buku bacaan, fasilitas belajar, dan beasiswa alat sekolah.",
        "Lembaga Anda dapat mengajukan kemitraan secara online.",
      ],
      ctaLabel: "Lihat Mitra & Ajukan Kerja Sama",
      ctaHref: "/kemitraan",
    },
    {
      id: "beneficiaries",
      label: "Penerima Manfaat",
      value: settings.stats_beneficiaries,
      suffix: "+",
      iconName: "grad",
      description:
        "Siswa SD/SMP dan masyarakat belajar di Kabupaten Gresik yang merasakan langsung dampak pendampingan Gresik Mengajar.",
      highlights: [
        "Fokus pada peningkatan minat baca, numerasi dasar, dan penguatan karakter.",
        "Mendukung ekosistem pendidikan inklusif di seluruh kecamatan Gresik.",
      ],
      ctaLabel: "Bergabung Menjadi Relawan",
      ctaHref: "/relawan",
    },
  ];

  const renderIcon = (name: StatDetail["iconName"]) => {
    if (name === "users") return <Users className="h-6 w-6" />;
    if (name === "book") return <BookOpen className="h-6 w-6" />;
    if (name === "sparkles") return <Sparkles className="h-6 w-6" />;
    if (name === "handshake") return <Handshake className="h-6 w-6" />;
    return <GraduationCap className="h-6 w-6" />;
  };

  return (
    <>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {stats.map((stat) => (
          <button
            key={stat.id}
            type="button"
            onClick={() => setActiveStat(stat)}
            className="group flex flex-col items-center text-center p-4 rounded-2xl border border-transparent hover:border-[#1E88E5]/30 hover:bg-sky-50/60 transition-all cursor-pointer card-interactive"
          >
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-50 text-[#1E88E5] group-hover:bg-[#1E88E5] group-hover:text-white transition-colors">
              {renderIcon(stat.iconName)}
            </div>
            <div className="text-2xl sm:text-3xl font-extrabold text-[#0F294A]">
              {stat.value.toLocaleString("id-ID")}
              {stat.suffix}
            </div>
            <div className="mt-1 text-xs sm:text-sm font-semibold text-slate-600 group-hover:text-[#0F294A]">
              {stat.label}
            </div>
            <span className="mt-1.5 text-[10px] font-bold text-[#1E88E5] opacity-0 group-hover:opacity-100 transition-opacity">
              Klik untuk detail &rarr;
            </span>
          </button>
        ))}
      </div>

      {activeStat && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs"
          onClick={() => setActiveStat(null)}
        >
          <div
            className="max-w-lg w-full rounded-3xl bg-white p-6 sm:p-8 shadow-2xl space-y-5 animate-fade-in-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-50 text-[#1E88E5]">
                  {renderIcon(activeStat.iconName)}
                </div>
                <div>
                  <div className="text-2xl font-extrabold text-[#0F294A]">
                    {activeStat.value.toLocaleString("id-ID")}
                    {activeStat.suffix}
                  </div>
                  <div className="text-sm font-bold text-[#F97316]">
                    {activeStat.label}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveStat(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <p className="text-sm text-slate-600 leading-relaxed">
              {activeStat.description}
            </p>

            <ul className="space-y-2 rounded-2xl bg-slate-50 border border-slate-200 p-4 text-xs text-slate-700">
              {activeStat.highlights.map((h, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="text-[#1E88E5] font-bold">&bull;</span>
                  <span>{h}</span>
                </li>
              ))}
            </ul>

            <div className="flex justify-end gap-2">
              <Link
                href={activeStat.ctaHref}
                onClick={() => setActiveStat(null)}
                className="inline-flex items-center gap-2 rounded-xl bg-[#0F294A] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#1E88E5] transition"
              >
                <span>{activeStat.ctaLabel}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
