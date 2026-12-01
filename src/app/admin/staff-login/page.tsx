"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  BookOpen,
  FolderKanban,
  Loader2,
  Newspaper,
  ShieldCheck,
  Users,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export default function StaffLoginPage() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const configured = isSupabaseConfigured();

  const handleGoogleLogin = async () => {
    if (!configured) {
      setError("Supabase belum dikonfigurasi pada .env.local.");
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const supabase = createClient();
      const { error: authError } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/auth/callback?next=/admin`,
          queryParams: {
            prompt: "select_account",
          },
        },
      });
      if (authError) {
        setError(authError.message);
        setLoading(false);
      }
    } catch {
      setError("Gagal memulai autentikasi Google.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#0F294A] via-[#153e70] to-[#1E88E5] px-4 py-12">
      <div className="w-full max-w-lg rounded-3xl bg-white p-8 shadow-2xl border border-slate-100">
        <div className="text-center mb-7">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#1E88E5] text-white shadow-md">
            <Users className="h-7 w-7" />
          </div>
          <h1 className="text-2xl font-extrabold text-[#0F294A]">
            Portal Kontributor & Pengurus
          </h1>
          <p className="mt-1.5 text-sm text-slate-500">
            Masuk menggunakan akun Google (Gmail) yang telah didaftarkan oleh
            Super Admin Gresik Mengajar.
          </p>
        </div>

        {/* Matriks Hak Akses */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
          <div className="rounded-2xl bg-sky-50 border border-sky-200 p-4">
            <div className="flex items-center gap-2 text-xs font-extrabold uppercase text-[#0F294A] mb-2">
              <Newspaper className="h-4 w-4 text-[#1E88E5]" />
              <span>Role Kontributor</span>
            </div>
            <ul className="text-xs text-slate-600 space-y-1">
              <li>&bull; Manajemen Berita & Artikel</li>
              <li>&bull; Manajemen Dokumentasi</li>
            </ul>
          </div>
          <div className="rounded-2xl bg-orange-50 border border-orange-200 p-4">
            <div className="flex items-center gap-2 text-xs font-extrabold uppercase text-[#0F294A] mb-2">
              <FolderKanban className="h-4 w-4 text-[#F97316]" />
              <span>Role Pengurus</span>
            </div>
            <ul className="text-xs text-slate-600 space-y-1">
              <li>&bull; Manajemen Program</li>
              <li>&bull; Manajemen Kemitraan</li>
            </ul>
          </div>
        </div>

        {error && (
          <div className="mb-5 rounded-xl bg-red-50 border border-red-200 p-3.5 text-xs font-medium text-red-700">
            {error}
          </div>
        )}

        <button
          type="button"
          onClick={handleGoogleLogin}
          disabled={loading}
          className="flex w-full items-center justify-center gap-3 rounded-xl border border-slate-300 bg-white px-5 py-3.5 text-sm font-bold text-slate-800 shadow-xs hover:bg-slate-50 transition-all disabled:opacity-50 cursor-pointer"
        >
          {loading ? (
            <Loader2 className="h-5 w-5 animate-spin text-[#1E88E5]" />
          ) : (
            <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#4285F4"
                d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
              />
              <path
                fill="#FBBC05"
                d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
              />
            </svg>
          )}
          <span>
            {loading
              ? "Menghubungkan ke Google..."
              : "Masuk dengan Akun Google Terdaftar"}
          </span>
        </button>

        <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-slate-100 text-xs">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 font-semibold text-slate-500 hover:text-[#0F294A]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Kembali ke Website</span>
          </Link>
          <Link
            href="/admin/login"
            className="inline-flex items-center gap-1.5 font-semibold text-[#1E88E5] hover:underline"
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>Login Super Admin</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
