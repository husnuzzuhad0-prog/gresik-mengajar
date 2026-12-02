"use client";

import React, { useState } from "react";
import { CheckCircle2, Loader2, RefreshCw, Shield } from "lucide-react";
import type { DomsRole } from "@/types/database";
import { Button, Card } from "@/components/ui/primitives";

const ROLE_INFO: Record<
  DomsRole,
  { label: string; description: string }
> = {
  super_admin: {
    label: "SUPER ADMIN",
    description: "Kendali penuh seluruh sistem, akun, dan konfigurasi.",
  },
  pengurus: {
    label: "PENGURUS",
    description:
      "Mengelola organisasi, verifikasi relawan, program, jadwal, rencana kerja, dan pengumuman.",
  },
  kontributor: {
    label: "KONTRIBUTOR",
    description:
      "Mengelola berita/artikel, dokumentasi kegiatan, serta mengusulkan program & rencana kerja.",
  },
  relawan: {
    label: "RELAWAN",
    description:
      "Mengikuti program, melihat jadwal & rencana kerja, ruang relawan, dan riwayat partisipasi.",
  },
};

export function RoleSwitchClient({
  primaryRole,
  activeRole,
  allowedRoles,
}: {
  primaryRole: DomsRole;
  activeRole: DomsRole;
  allowedRoles: DomsRole[];
}) {
  const [selected, setSelected] = useState<DomsRole>(activeRole);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSwitch = async () => {
    if (selected === activeRole) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/portal/switch-role", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ targetRole: selected }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Gagal mengganti role.");
        setLoading(false);
        return;
      }
      window.location.href = json.redirectTo || "/portal/relawan";
    } catch {
      setError("Terjadi gangguan jaringan.");
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#0F294A]">
          PENGATURAN ROLE AKUN
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Berpindah peran secara mandiri sesuai kewenangan akun Anda tanpa
          perlu login ulang.
        </p>
      </div>

      <Card className="p-6 sm:p-8 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-2xl bg-slate-50 border border-slate-200 p-4">
          <div>
            <div className="text-xs font-bold uppercase text-slate-400">
              Role Utama
            </div>
            <div className="mt-1 text-base font-extrabold text-[#0F294A] flex items-center gap-1.5">
              <Shield className="h-4 w-4 text-[#F97316]" />
              <span>{ROLE_INFO[primaryRole]?.label}</span>
            </div>
          </div>
          <div>
            <div className="text-xs font-bold uppercase text-slate-400">
              Role Aktif Saat Ini
            </div>
            <div className="mt-1 text-base font-extrabold text-[#1E88E5]">
              {ROLE_INFO[activeRole]?.label}
            </div>
          </div>
        </div>

        {error && (
          <div className="rounded-xl bg-red-50 border border-red-200 p-3.5 text-xs font-medium text-red-700">
            {error}
          </div>
        )}

        {allowedRoles.length === 0 ? (
          <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 text-sm text-amber-900">
            Akun dengan role utama <strong>Relawan</strong> tidak memiliki fitur
            pergantian role mandiri.
          </div>
        ) : (
          <div className="space-y-3">
            <div className="text-xs font-bold uppercase text-slate-500">
              Pilihan Role yang Diizinkan:
            </div>
            {allowedRoles.map((r) => {
              const info = ROLE_INFO[r];
              const isSelected = selected === r;
              return (
                <button
                  key={r}
                  type="button"
                  onClick={() => setSelected(r)}
                  className={`w-full text-left rounded-2xl border p-4 transition-all cursor-pointer flex items-start justify-between gap-3 ${
                    isSelected
                      ? "border-[#1E88E5] bg-sky-50/70 shadow-xs"
                      : "border-slate-200 bg-white hover:border-slate-300"
                  }`}
                >
                  <div>
                    <div className="font-extrabold text-sm text-[#0F294A]">
                      {info.label}
                    </div>
                    <div className="text-xs text-slate-600 mt-0.5">
                      {info.description}
                    </div>
                  </div>
                  {isSelected && (
                    <CheckCircle2 className="h-5 w-5 text-[#1E88E5] shrink-0" />
                  )}
                </button>
              );
            })}

            <div className="pt-3">
              <Button
                type="button"
                variant="primary"
                size="lg"
                disabled={loading || selected === activeRole}
                onClick={handleSwitch}
                className="w-full"
              >
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <RefreshCw className="h-4 w-4" />
                )}
                <span>GANTI ROLE</span>
              </Button>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
