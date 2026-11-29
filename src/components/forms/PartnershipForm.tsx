"use client";

import React, { useState } from "react";
import { CheckCircle2, Handshake, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/primitives";

export function PartnershipForm() {
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const [form, setForm] = useState({
    partner_name: "",
    partner_type: "Sekolah / Lembaga Pendidikan",
    contact_person: "",
    contact_email: "",
    contact_whatsapp: "",
    proposal_message: "",
    website_hp: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setStatus(null);
    try {
      const res = await fetch("/api/partnerships", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (!res.ok) {
        setStatus({
          type: "error",
          message: json.error || "Gagal mengirim pengajuan kemitraan.",
        });
      } else {
        setStatus({
          type: "success",
          message:
            json.message ||
            "Pengajuan kemitraan Anda telah kami terima. Tim kami akan segera menghubungi Anda.",
        });
        setForm({
          partner_name: "",
          partner_type: "Sekolah / Lembaga Pendidikan",
          contact_person: "",
          contact_email: "",
          contact_whatsapp: "",
          proposal_message: "",
          website_hp: "",
        });
      }
    } catch {
      setStatus({
        type: "error",
        message: "Terjadi kesalahan jaringan. Silakan coba lagi.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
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

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1.5">
            Nama Instansi / Lembaga / Perusahaan *
          </label>
          <input
            type="text"
            required
            value={form.partner_name}
            onChange={(e) => setForm({ ...form, partner_name: e.target.value })}
            placeholder="Contoh: SDN 1 Gresik / PT Nusantara"
            className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-[#1E88E5]"
          />
        </div>
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1.5">
            Kategori Mitra *
          </label>
          <select
            value={form.partner_type}
            onChange={(e) => setForm({ ...form, partner_type: e.target.value })}
            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-[#1E88E5]"
          >
            <option value="Sekolah / Lembaga Pendidikan">
              Sekolah / Lembaga Pendidikan
            </option>
            <option value="Pemerintah Daerah / Desa">
              Pemerintah Daerah / Desa
            </option>
            <option value="Perusahaan / CSR">Perusahaan / CSR</option>
            <option value="Komunitas & NGO">Komunitas & NGO</option>
            <option value="Media Partner">Media Partner</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1.5">
            Nama Narahubung *
          </label>
          <input
            type="text"
            required
            value={form.contact_person}
            onChange={(e) =>
              setForm({ ...form, contact_person: e.target.value })
            }
            placeholder="Nama PIC"
            className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-[#1E88E5]"
          />
        </div>
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1.5">
            Email *
          </label>
          <input
            type="email"
            required
            value={form.contact_email}
            onChange={(e) =>
              setForm({ ...form, contact_email: e.target.value })
            }
            placeholder="pic@instansi.id"
            className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-[#1E88E5]"
          />
        </div>
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1.5">
            Nomor WhatsApp *
          </label>
          <input
            type="tel"
            required
            value={form.contact_whatsapp}
            onChange={(e) =>
              setForm({ ...form, contact_whatsapp: e.target.value })
            }
            placeholder="0812xxxxxxxx"
            className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-[#1E88E5]"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-semibold text-slate-700 mb-1.5">
          Bentuk Kerja Sama yang Diajukan *
        </label>
        <textarea
          required
          rows={4}
          value={form.proposal_message}
          onChange={(e) =>
            setForm({ ...form, proposal_message: e.target.value })
          }
          placeholder="Jelaskan bentuk kolaborasi, dukungan program, atau kegiatan bersama yang diharapkan..."
          className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-[#1E88E5]"
        />
      </div>

      <Button
        type="submit"
        variant="primary"
        size="lg"
        disabled={loading}
        className="w-full"
      >
        {loading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>Mengirim Pengajuan...</span>
          </>
        ) : (
          <>
            <Handshake className="h-4 w-4" />
            <span>Ajukan Kemitraan</span>
          </>
        )}
      </Button>
    </form>
  );
}
