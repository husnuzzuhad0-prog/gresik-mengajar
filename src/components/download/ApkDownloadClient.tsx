"use client";

import React, { useEffect, useState } from "react";
import {
  CheckCircle2,
  Download,
  ExternalLink,
  Smartphone,
  Sparkles,
} from "lucide-react";
import type { WebsiteSettings } from "@/types/database";
import { Badge, Button, Card } from "@/components/ui/primitives";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export function ApkDownloadClient({
  settings,
}: {
  settings: WebsiteSettings;
}) {
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(false);

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  const handleInstallPwa = async () => {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    const choice = await deferredPrompt.userChoice;
    if (choice.outcome === "accepted") {
      setInstalled(true);
    }
    setDeferredPrompt(null);
  };

  const hasApkUrl = Boolean(
    settings.apk_download_url && settings.apk_download_url.trim().length > 0
  );

  return (
    <div className="space-y-10">
      <Card className="overflow-hidden bg-gradient-to-br from-[#0F294A] via-[#123560] to-[#1E88E5] text-white border-none p-8 sm:p-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8 space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="orange">
                Versi {settings.apk_version || "1.0.0"}
              </Badge>
              <Badge variant="blue" className="bg-white/15 text-white border-white/20">
                Ukuran: {settings.apk_size || "12 MB"}
              </Badge>
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold leading-tight">
              Aplikasi Mobile Gresik Mengajar
            </h1>
            <p className="text-sky-100 leading-relaxed max-w-2xl">
              {settings.apk_release_notes ||
                "Akses program pendidikan, berita kegiatan, jadwal relawan, sertifikat digital, dan Ruang Relawan real-time langsung dari ponsel Anda."}
            </p>

            <div className="flex flex-wrap gap-3 pt-2">
              {hasApkUrl && (
                <a
                  href={settings.apk_download_url!}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#F97316] px-6 py-3.5 text-sm font-extrabold text-white shadow-lg hover:bg-[#ea660a] transition"
                >
                  <Download className="h-5 w-5" />
                  <span>Download APK Android (.apk)</span>
                  <ExternalLink className="h-4 w-4" />
                </a>
              )}

              {deferredPrompt ? (
                <Button
                  type="button"
                  variant="secondary"
                  size="lg"
                  onClick={handleInstallPwa}
                  className="bg-white text-[#0F294A] hover:bg-sky-50"
                >
                  <Smartphone className="h-5 w-5 text-[#1E88E5]" />
                  <span>Install Langsung ke Ponsel (Web App)</span>
                </Button>
              ) : installed ? (
                <span className="inline-flex items-center gap-2 rounded-xl bg-emerald-500/20 border border-emerald-300/40 px-5 py-3 text-sm font-bold text-emerald-100">
                  <CheckCircle2 className="h-5 w-5" />
                  <span>Aplikasi Berhasil Diinstal!</span>
                </span>
              ) : (
                <div className="inline-flex items-center gap-2 rounded-xl bg-white/10 border border-white/20 px-5 py-3 text-xs font-semibold text-sky-100">
                  <Sparkles className="h-4 w-4 text-[#F97316]" />
                  <span>
                    {hasApkUrl
                      ? "Atau install via browser: Menu Browser → Tambahkan ke Layar Utama"
                      : "Install langsung via Chrome/Safari: Menu Browser → Install App / Tambahkan ke Layar Utama"}
                  </span>
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-4 flex justify-center">
            <div className="h-44 w-44 rounded-3xl bg-white/10 border border-white/20 p-5 flex flex-col items-center justify-center text-center shadow-2xl">
              <img
                src="https://gkkgsjpxdfqmyjaxsnyr.supabase.co/storage/v1/object/public/media/branding/1795936681451-h36bxx.jpeg"
                alt="Logo Aplikasi Gresik Mengajar"
                className="h-24 w-24 rounded-2xl object-cover shadow-md mb-3 bg-white"
              />
              <span className="text-xs font-bold tracking-wider uppercase text-sky-200">
                Gresik Mengajar App
              </span>
            </div>
          </div>
        </div>
      </Card>

      {/* Panduan Instalasi */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="p-6 space-y-3">
          <h2 className="text-lg font-extrabold text-[#0F294A]">
            Cara Install di Android (APK / Chrome)
          </h2>
          <ol className="list-decimal pl-5 space-y-2 text-sm text-slate-600">
            <li>
              <strong>Via File APK:</strong> Klik tombol{" "}
              <em>Download APK Android</em> di atas (jika tersedia), buka file{" "}
              <code className="font-mono text-xs bg-slate-100 px-1">.apk</code>{" "}
              yang terunduh, lalu izinkan instalasi dari sumber ini dan ketuk{" "}
              <strong>Install</strong>.
            </li>
            <li>
              <strong>Via Google Chrome (Tanpa File APK):</strong> Buka website
              ini di Chrome Android, ketuk ikon titik tiga (<strong>⋮</strong>)
              di kanan atas, lalu pilih{" "}
              <strong>Tambahkan ke Layar Utama / Install App</strong>.
            </li>
          </ol>
        </Card>

        <Card className="p-6 space-y-3">
          <h2 className="text-lg font-extrabold text-[#0F294A]">
            Cara Install di iPhone / iPad (iOS Safari)
          </h2>
          <ol className="list-decimal pl-5 space-y-2 text-sm text-slate-600">
            <li>
              Buka website <strong>Gresik Mengajar</strong> menggunakan browser{" "}
              <strong>Safari</strong>.
            </li>
            <li>
              Ketuk tombol <strong>Bagikan (Share)</strong> di bagian bawah
              layar.
            </li>
            <li>
              Gulir ke bawah dan pilih{" "}
              <strong>Tambahkan ke Layar Utama (Add to Home Screen)</strong>,
              lalu ketuk <strong>Tambah</strong>.
            </li>
          </ol>
        </Card>
      </div>
    </div>
  );
}
