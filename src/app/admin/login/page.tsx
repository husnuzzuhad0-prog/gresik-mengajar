"use client";

import React, { useState } from "react";
import Link from "next/link";
import { BookOpen, Lock, AlertTriangle, ArrowLeft, Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export default function AdminLoginPage() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const configured = isSupabaseConfigured();

  const handleGoogleLogin = async () => {
    if (!configured) {
      setError(
        "Supabase belum dikonfigurasi pada .env.local. Silakan lengkapi NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_ANON_KEY terlebih dahulu."
      );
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
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#0F294A] via-[#123560] to-[#1E88E5] px-4 py-12">
      <div className="w-full max-w-md rounded-3xl bg-white p-8 shadow-2xl border border-slate-100">
        <div className="text-center mb-8">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#0F294A] text-white shadow-md">
            <BookOpen className="h-7 w-7" />
          </div>
          <h1 className="text-2xl font-extrabold text-[#0F294A]">
            Administrator Gresik Mengajar
          </h1>
          <p className="mt-1.5 text-sm text-slate-500">
            Masuk ke Dashboard CMS menggunakan akun Google resmi administrator.
          </p>
        </div>

        <div className="mb-6 rounded-2xl bg-sky-50 border border-sky-200 p-4 text-xs text-[#0F294A] flex items-start gap-2.5">
          <Lock className="h-4 w-4 text-[#1E88E5] shrink-0 mt-0.5" />
          <div>
            <p className="font-bold">Akses Terbatas (Super Admin)</p>
            <p className="mt-0.5 text-slate-600">
              Hanya email utama{" "}
              <span className="font-semibold text-[#0F294A]">
                husnuzzuhad0@gmail.com
              </span>{" "}
              yang diizinkan mengakses dashboard. Pendaftaran admin terbuka
              dinonaktifkan.
            </p>
          </div>
        </div>

        {!configured && (
          <div className="mb-6 rounded-2xl bg-amber-50 border border-amber-200 p-4 text-xs text-amber-900 flex items-start gap-2.5">
            <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">Supabase Belum Terkonfigurasi</p>
              <p className="mt-1 leading-relaxed">
                Salin <code className="font-mono font-bold">.env.example</code>{" "}
                menjadi <code className="font-mono font-bold">.env.local</code>,
                isi kredensial Supabase Anda, dan jalankan{" "}
                <code className="font-mono font-bold">supabase/schema.sql</code>{" "}
                di SQL Editor Supabase.
              </p>
            </div>
          </div>
        )}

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
          <span>{loading ? "Menghubungkan ke Google..." : "Masuk dengan Google"}</span>
        </button>

        <div className="mt-6 flex flex-col items-center gap-2.5 text-center">
          <Link
            href="/admin/staff-login"
            className="text-xs font-bold text-[#1E88E5] hover:underline"
          >
            Login sebagai Kontributor atau Pengurus &rarr;
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-[#0F294A]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Kembali ke Website Publik</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
