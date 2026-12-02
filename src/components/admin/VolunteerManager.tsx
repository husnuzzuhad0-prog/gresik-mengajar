"use client";

import React, { useMemo, useState } from "react";
import {
  CheckCircle2,
  Download,
  Eye,
  Loader2,
  Search,
  UserCheck,
  UserX,
  X,
  XCircle,
} from "lucide-react";
import type {
  ActivitySchedule,
  Certificate,
  ContributionHistory,
  Division,
  Program,
  VolunteerProfile,
  WorkPlan,
} from "@/types/database";
import { formatDateIndo } from "@/lib/utils";
import { Badge, Button, Card } from "@/components/ui/primitives";
import {
  CertificateTab,
  ScheduleTab,
  WorkPlanTab,
  type WorkPlanConfirmationRow,
} from "@/components/admin/VolunteerHubExtensions";

export function VolunteerManager({
  initialVolunteers,
  divisions,
  programs = [],
  initialSchedules = [],
  initialWorkPlans = [],
  initialConfirmations = [],
  initialContributions = [],
  initialCertificates = [],
}: {
  initialVolunteers: VolunteerProfile[];
  divisions: Division[];
  programs?: Program[];
  initialSchedules?: ActivitySchedule[];
  initialWorkPlans?: WorkPlan[];
  initialConfirmations?: WorkPlanConfirmationRow[];
  initialContributions?: ContributionHistory[];
  initialCertificates?: Certificate[];
}) {
  const [activeHubTab, setActiveHubTab] = useState<
    "verifikasi" | "jadwal" | "rencana" | "sertifikat"
  >("verifikasi");
  const [volunteers, setVolunteers] =
    useState<VolunteerProfile[]>(initialVolunteers);
  const [filter, setFilter] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [selectedVol, setSelectedVol] = useState<VolunteerProfile | null>(null);
  const [selectedDivisionId, setSelectedDivisionId] = useState<string>("");
  const [reason, setReason] = useState<string>("");
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [msg, setMsg] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const summary = useMemo(() => {
    return {
      total: volunteers.length,
      pending: volunteers.filter((v) => v.verification_status === "pending")
        .length,
      active: volunteers.filter((v) => v.membership_status === "active").length,
      rejected: volunteers.filter((v) => v.verification_status === "rejected")
        .length,
    };
  }, [volunteers]);

  const filtered = useMemo(() => {
    return volunteers.filter((v) => {
      if (
        search.trim() &&
        !v.full_name.toLowerCase().includes(search.trim().toLowerCase()) &&
        !(v.volunteer_code || "")
          .toLowerCase()
          .includes(search.trim().toLowerCase()) &&
        !v.institution.toLowerCase().includes(search.trim().toLowerCase())
      ) {
        return false;
      }
      if (filter === "pending" && v.verification_status !== "pending")
        return false;
      if (filter === "active" && v.membership_status !== "active")
        return false;
      if (filter === "rejected" && v.verification_status !== "rejected")
        return false;
      if (filter === "inactive" && v.membership_status !== "inactive")
        return false;
      return true;
    });
  }, [volunteers, filter, search]);

  const handleAction = async (
    volunteerId: string,
    action: "approve_and_activate" | "reject" | "deactivate",
    customReason?: string
  ) => {
    let finalReason = customReason ?? reason;
    if (action === "reject" && !finalReason.trim()) {
      const promptReason = window.prompt(
        "Masukkan alasan penolakan (opsional, akan terlihat oleh calon relawan):",
        ""
      );
      if (promptReason === null) return; // user cancelled
      finalReason = promptReason;
    }

    setProcessingId(volunteerId);
    setMsg(null);
    try {
      const res = await fetch("/api/portal/volunteers/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          volunteerId,
          action,
          reason: finalReason,
          divisionId: selectedDivisionId || undefined,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setMsg({
          type: "error",
          text: json.error || "Gagal memperbarui status relawan.",
        });
      } else if (json.data) {
        setVolunteers((prev) =>
          prev.map((v) => (v.id === json.data.id ? json.data : v))
        );
        if (selectedVol?.id === json.data.id) {
          setSelectedVol(json.data);
        }
        setReason("");
        setMsg({
          type: "success",
          text:
            action === "approve_and_activate"
              ? `Relawan ${json.data.full_name} DITERIMA & DIAKTIFKAN (ID: ${json.data.volunteer_code}).`
              : action === "reject"
              ? `Pendaftaran ${json.data.full_name} DITOLAK.`
              : `Keanggotaan ${json.data.full_name} dinonaktifkan.`,
        });
      }
    } catch {
      setMsg({ type: "error", text: "Terjadi gangguan jaringan." });
    } finally {
      setProcessingId(null);
    }
  };

  const exportCsv = () => {
    const headers = [
      "ID Relawan",
      "Nama Lengkap",
      "Email",
      "WhatsApp",
      "Instansi",
      "Divisi",
      "Status Verifikasi",
      "Status Keanggotaan",
      "Tanggal Daftar",
    ];
    const rows = filtered.map((v) =>
      [
        v.volunteer_code || "-",
        v.full_name,
        v.email,
        v.whatsapp,
        v.institution,
        v.division?.name || v.preferred_division,
        v.verification_status,
        v.membership_status,
        v.created_at,
      ]
        .map((cell) => `"${String(cell).replace(/"/g, '""')}"`)
        .join(",")
    );
    const csvContent = "\uFEFF" + [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `relawan-gresik-mengajar-${new Date()
      .toISOString()
      .slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#0F294A]">
            Manajemen &amp; Verifikasi Relawan
          </h1>
          <p className="text-sm text-slate-500">
            Periksa biodata pendaftar, terima atau tolak pengajuan relawan,
            terbitkan ID Relawan otomatis, dan ekspor data ke Excel/CSV.
          </p>
        </div>
        <Button onClick={exportCsv} variant="primary">
          <Download className="h-4 w-4" />
          <span>Ekspor CSV / Excel</span>
        </Button>
      </div>

      {/* Ringkasan Status */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {[
          { id: "verifikasi", label: "1. Verifikasi & Data Relawan" },
          { id: "jadwal", label: "2. Jadwal Kegiatan Detail" },
          { id: "rencana", label: "3. Rencana Kerja & Komitmen" },
          { id: "sertifikat", label: "4. Partisipasi & Sertifikat Digital" },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() =>
              setActiveHubTab(
                t.id as "verifikasi" | "jadwal" | "rencana" | "sertifikat"
              )
            }
            className={`rounded-xl px-4 py-2 text-xs font-bold cursor-pointer transition ${
              activeHubTab === t.id
                ? "bg-[#0F294A] text-white shadow-xs"
                : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-50"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {activeHubTab === "jadwal" && (
        <ScheduleTab
          initialSchedules={initialSchedules}
          programs={programs}
        />
      )}

      {activeHubTab === "rencana" && (
        <WorkPlanTab
          initialPlans={initialWorkPlans}
          divisions={divisions}
          initialConfirmations={initialConfirmations}
        />
      )}

      {activeHubTab === "sertifikat" && (
        <CertificateTab
          confirmedVolunteers={volunteers.filter(
            (v) => v.membership_status === "active"
          )}
          initialContributions={initialContributions}
          initialCertificates={initialCertificates}
        />
      )}

      {activeHubTab === "verifikasi" && (
        <>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card className="p-4">
          <div className="text-xs font-bold uppercase text-slate-400">
            Total Pendaftar
          </div>
          <div className="mt-1 text-2xl font-extrabold text-[#0F294A]">
            {summary.total}
          </div>
        </Card>
        <Card className="p-4 border-amber-200 bg-amber-50/40">
          <div className="text-xs font-bold uppercase text-amber-700">
            Menunggu Verifikasi
          </div>
          <div className="mt-1 text-2xl font-extrabold text-amber-700">
            {summary.pending}
          </div>
        </Card>
        <Card className="p-4 border-emerald-200 bg-emerald-50/40">
          <div className="text-xs font-bold uppercase text-emerald-700">
            Diterima &amp; Aktif
          </div>
          <div className="mt-1 text-2xl font-extrabold text-emerald-700">
            {summary.active}
          </div>
        </Card>
        <Card className="p-4">
          <div className="text-xs font-bold uppercase text-slate-400">
            Ditolak
          </div>
          <div className="mt-1 text-2xl font-extrabold text-rose-600">
            {summary.rejected}
          </div>
        </Card>
      </div>

      {msg && (
        <div
          className={`rounded-xl px-4 py-3 text-sm font-medium border ${
            msg.type === "success"
              ? "bg-emerald-50 text-emerald-800 border-emerald-200"
              : "bg-red-50 text-red-800 border-red-200"
          }`}
        >
          {msg.text}
        </div>
      )}

      {/* Filter & Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {[
            { id: "all", label: "Semua" },
            { id: "pending", label: "Menunggu Verifikasi" },
            { id: "active", label: "Diterima & Aktif" },
            { id: "rejected", label: "Ditolak" },
            { id: "inactive", label: "Nonaktif" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`rounded-full px-4 py-1.5 text-xs font-bold cursor-pointer transition ${
                filter === tab.id
                  ? "bg-[#0F294A] text-white"
                  : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-50"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama, ID, instansi..."
            className="w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 py-2 text-xs outline-none focus:border-[#1E88E5]"
          />
        </div>
      </div>

      {/* Tabel Pendaftar */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs font-bold uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3.5">Calon / Relawan</th>
                <th className="px-5 py-3.5">ID Relawan</th>
                <th className="px-5 py-3.5">Instansi &amp; Kontak</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Keputusan &amp; Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-5 py-10 text-center text-slate-500"
                  >
                    Belum ada pendaftar relawan pada kategori ini.
                  </td>
                </tr>
              ) : (
                filtered.map((v) => (
                  <tr key={v.id} className="hover:bg-slate-50/50">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="h-11 w-11 rounded-xl overflow-hidden bg-slate-200 shrink-0">
                          {v.photo_url ? (
                            <img
                              src={v.photo_url}
                              alt={v.full_name}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="h-full w-full flex items-center justify-center font-bold text-slate-600">
                              {v.full_name.charAt(0)}
                            </div>
                          )}
                        </div>
                        <div>
                          <div className="font-bold text-[#0F294A]">
                            {v.full_name}
                          </div>
                          <div className="text-xs text-slate-500">
                            {v.division?.name || v.preferred_division || "-"}
                          </div>
                          <div className="text-[11px] text-slate-400">
                            Daftar: {formatDateIndo(v.created_at)}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 font-mono text-xs font-bold text-[#1E88E5]">
                      {v.volunteer_code || "Belum Terbit"}
                    </td>
                    <td className="px-5 py-4 text-xs text-slate-600">
                      <div className="font-semibold text-slate-800">
                        {v.institution || "-"}
                      </div>
                      <div>{v.email}</div>
                      <div className="font-semibold text-emerald-700">
                        {v.whatsapp}
                      </div>
                    </td>
                    <td className="px-5 py-4 space-y-1">
                      <div>
                        <Badge
                          variant={
                            v.verification_status === "approved"
                              ? "green"
                              : v.verification_status === "pending"
                              ? "orange"
                              : "default"
                          }
                        >
                          {v.verification_status === "approved"
                            ? "Disetujui"
                            : v.verification_status === "pending"
                            ? "Menunggu"
                            : "Ditolak"}
                        </Badge>
                      </div>
                      <div>
                        <Badge
                          variant={
                            v.membership_status === "active" ? "blue" : "outline"
                          }
                          className="text-[10px]"
                        >
                          {v.membership_status === "active"
                            ? "Anggota Aktif"
                            : "Nonaktif"}
                        </Badge>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-right space-x-1.5 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedVol(v);
                          setSelectedDivisionId(v.division_id || "");
                          setReason(v.admin_notes || "");
                        }}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-[#0F294A] hover:bg-slate-100 cursor-pointer"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        <span>Detail</span>
                      </button>

                      {v.membership_status !== "active" && (
                        <button
                          type="button"
                          disabled={processingId === v.id}
                          onClick={() =>
                            handleAction(v.id, "approve_and_activate", "")
                          }
                          className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-xs font-bold text-white hover:bg-emerald-700 cursor-pointer disabled:opacity-50"
                        >
                          {processingId === v.id ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <UserCheck className="h-3.5 w-3.5" />
                          )}
                          <span>Terima</span>
                        </button>
                      )}

                      {v.verification_status !== "rejected" &&
                        v.membership_status !== "active" && (
                          <button
                            type="button"
                            disabled={processingId === v.id}
                            onClick={() => handleAction(v.id, "reject")}
                            className="inline-flex items-center gap-1 rounded-lg bg-red-600 px-2.5 py-1.5 text-xs font-bold text-white hover:bg-red-700 cursor-pointer disabled:opacity-50"
                          >
                            <XCircle className="h-3.5 w-3.5" />
                            <span>Tolak</span>
                          </button>
                        )}

                      {v.membership_status === "active" && (
                        <button
                          type="button"
                          disabled={processingId === v.id}
                          onClick={() => handleAction(v.id, "deactivate", "")}
                          className="inline-flex items-center gap-1 rounded-lg bg-slate-200 px-2.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-300 cursor-pointer"
                        >
                          <UserX className="h-3.5 w-3.5" />
                          <span>Nonaktifkan</span>
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Modal Detail & Keputusan */}
      {selectedVol && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs"
          onClick={() => setSelectedVol(null)}
        >
          <div
            className="max-w-2xl w-full max-h-[90vh] overflow-y-auto rounded-3xl bg-white p-6 sm:p-8 shadow-2xl space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-4">
                {selectedVol.photo_url && (
                  <img
                    src={selectedVol.photo_url}
                    alt={selectedVol.full_name}
                    className="h-16 w-16 rounded-2xl object-cover border border-slate-200"
                  />
                )}
                <div>
                  <h2 className="text-xl font-extrabold text-[#0F294A]">
                    {selectedVol.full_name}
                  </h2>
                  <p className="text-xs text-slate-500">
                    ID: {selectedVol.volunteer_code || "Belum Terbit"} &bull;{" "}
                    {selectedVol.institution}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedVol(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-slate-50 p-4 rounded-2xl border border-slate-200">
              <div>
                <strong>TTL:</strong> {selectedVol.birth_place},{" "}
                {formatDateIndo(selectedVol.birth_date)}
              </div>
              <div>
                <strong>Jenis Kelamin:</strong> {selectedVol.gender}
              </div>
              <div>
                <strong>WhatsApp:</strong> {selectedVol.whatsapp}
              </div>
              <div>
                <strong>Email:</strong> {selectedVol.email}
              </div>
              <div className="sm:col-span-2">
                <strong>Alamat:</strong> {selectedVol.address}
              </div>
              <div className="sm:col-span-2">
                <strong>Keahlian:</strong> {selectedVol.skills}
              </div>
              <div className="sm:col-span-2">
                <strong>Publikasi Direktori:</strong>{" "}
                {selectedVol.agreed_public_directory
                  ? "Disetujui tampil di direktori publik"
                  : "Tidak disetujui tampil publik"}
              </div>
            </div>

            <div className="space-y-2 text-xs text-slate-700">
              <div>
                <strong>1. Alasan Mendaftar:</strong>{" "}
                {selectedVol.motivation_reason}
              </div>
              <div>
                <strong>2. Kontribusi:</strong>{" "}
                {selectedVol.motivation_contribution}
              </div>
              <div>
                <strong>3. Pengalaman Relevan:</strong>{" "}
                {selectedVol.motivation_experience}
              </div>
              <div>
                <strong>4. Harapan:</strong>{" "}
                {selectedVol.motivation_expectation}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-slate-200">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Tetapkan Divisi Penugasan
                </label>
                <select
                  value={selectedDivisionId}
                  onChange={(e) => setSelectedDivisionId(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs outline-none"
                >
                  <option value="">-- Sesuai Pilihan Relawan --</option>
                  {divisions.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Catatan / Alasan Keputusan
                </label>
                <input
                  type="text"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Catatan verifikasi untuk relawan..."
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none"
                />
              </div>
            </div>

            <div className="flex flex-wrap justify-end gap-2 pt-2">
              <Button
                variant="danger"
                size="sm"
                disabled={processingId === selectedVol.id}
                onClick={() => handleAction(selectedVol.id, "reject", reason)}
              >
                <XCircle className="h-4 w-4" />
                <span>Tolak Pendaftaran</span>
              </Button>
              <Button
                variant="primary"
                size="sm"
                disabled={processingId === selectedVol.id}
                onClick={() =>
                  handleAction(selectedVol.id, "approve_and_activate", reason)
                }
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>Terima &amp; Aktifkan Relawan</span>
              </Button>
            </div>
          </div>
        </div>
      )}
        </>
      )}
    </div>
  );
}
