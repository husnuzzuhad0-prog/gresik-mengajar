"use client";

import React from "react";
import Link from "next/link";
import { ShieldAlert, LogOut, ArrowLeft } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export default function AccessDeniedPage() {
  const handleLogout = async () => {
    if (isSupabaseConfigured()) {
      const supabase = createClient();
      await supabase.auth.signOut();
    }
    window.location.href = "/admin/login";
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4">
      <div className="max-w-md w-full rounded-3xl bg-white p-8 shadow-xl border border-red-100 text-center">
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50 text-red-600">
          <ShieldAlert className="h-9 w-9" />
        </div>
        <h1 className="text-2xl font-extrabold text-[#0F294A]">
          Akses Ditolak
        </h1>
        <p className="mt-3 text-sm text-slate-600 leading-relaxed">
          Akun Google yang Anda gunakan belum terdaftar atau tidak memiliki hak
          akses di sistem Gresik Mengajar. Silakan hubungi Super Admin (
          <span className="font-bold text-[#0F294A]">
            husnuzzuhad0@gmail.com
          </span>
          ) untuk mendaftarkan email Anda sebagai Kontributor atau Pengurus.
        </p>

        <div className="mt-7 flex flex-col gap-3">
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-sm font-bold text-white hover:bg-red-700 transition cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
            <span>Keluar & Ganti Akun Google</span>
          </button>
          <Link
            href="/"
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Kembali ke Beranda</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
