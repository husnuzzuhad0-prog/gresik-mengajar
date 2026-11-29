"use client";

import React, { useState } from "react";
import { CheckCircle2, Loader2, Send } from "lucide-react";
import { Button } from "@/components/ui/primitives";

export function VolunteerForm() {
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const [form, setForm] = useState({
    full_name: "",
    email: "",
    whatsapp: "",
    domicile: "",
    education_occupation: "",
    motivation: "",
    website_hp: "", // honeypot anti-spam
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setStatus(null);

    try {
      const res = await fetch("/api/volunteers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (!res.ok) {
        setStatus({
          type: "error",
          message: json.error || "Gagal mengirim pendaftaran.",
        });
      } else {
        setStatus({
          type: "success",
          message:
            json.message ||
            "Terima kasih! Pendaftaran relawan Anda berhasil dikirim.",
        });
        setForm({
          full_name: "",
          email: "",
          whatsapp: "",
          domicile: "",
          education_occupation: "",
          motivation: "",
          website_hp: "",
        });
      }
    } catch {
      setStatus({
        type: "error",
        message: "Terjadi gangguan jaringan. Silakan coba lagi.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Honeypot anti-spam */}
      <input
        type="text"
        name="website_hp"
        value={form.website_hp}
        onChange={(e) => setForm({ ...form, website_hp: e.target.value })}
        tabIndex={-1}
        autoComplete="off"
        className="hidden"
      />

      {status && (
        <div
          className={`rounded-xl p-4 text-sm flex items-start gap-2.5 ${
            status.type === "success"
              ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
              : "bg-red-50 text-red-800 border border-red-200"
          }`}
        >
          {status.type === "success" && (
            <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
          )}
          <span>{status.message}</span>
        </div>
      )}

      <div>
        <label className="block text-sm font-semibold text-slate-700 mb-1.5">
          Nama Lengkap *
        </label>
        <input
          type="text"
          required
          value={form.full_name}
          onChange={(e) => setForm({ ...form, full_name: e.target.value })}
          placeholder="Contoh: Ahmad Budi Santoso"
          className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-[#1E88E5] focus:ring-2 focus:ring-[#1E88E5]/20"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1.5">
            Email Aktif *
          </label>
          <input
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="nama@email.com"
            className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-[#1E88E5] focus:ring-2 focus:ring-[#1E88E5]/20"
          />
        </div>
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1.5">
            Nomor WhatsApp *
          </label>
          <input
            type="tel"
            required
            value={form.whatsapp}
            onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
            placeholder="0812xxxxxxxx"
            className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-[#1E88E5] focus:ring-2 focus:ring-[#1E88E5]/20"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1.5">
            Domisili (Kecamatan / Kota) *
          </label>
          <input
            type="text"
            required
            value={form.domicile}
            onChange={(e) => setForm({ ...form, domicile: e.target.value })}
            placeholder="Contoh: Kebomas, Gresik"
            className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-[#1E88E5] focus:ring-2 focus:ring-[#1E88E5]/20"
          />
        </div>
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1.5">
            Pendidikan / Pekerjaan *
          </label>
          <input
            type="text"
            required
            value={form.education_occupation}
            onChange={(e) =>
              setForm({ ...form, education_occupation: e.target.value })
            }
            placeholder="Contoh: Mahasiswa / Guru / Karyawan"
            className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-[#1E88E5] focus:ring-2 focus:ring-[#1E88E5]/20"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-semibold text-slate-700 mb-1.5">
          Motivasi Bergabung *
        </label>
        <textarea
          required
          rows={4}
          value={form.motivation}
          onChange={(e) => setForm({ ...form, motivation: e.target.value })}
          placeholder="Ceritakan alasan dan kontribusi yang ingin Anda berikan bersama Gresik Mengajar..."
          className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-[#1E88E5] focus:ring-2 focus:ring-[#1E88E5]/20"
        />
      </div>

      <Button
        type="submit"
        variant="accent"
        size="lg"
        disabled={loading}
        className="w-full"
      >
        {loading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>Mengirim Pendaftaran...</span>
          </>
        ) : (
          <>
            <Send className="h-4 w-4" />
            <span>Kirim Pendaftaran Relawan</span>
          </>
        )}
      </Button>
    </form>
  );
}
