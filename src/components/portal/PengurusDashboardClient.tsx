"use client";

import React, { useMemo, useState } from "react";
import {
  CheckCircle2,
  Download,
  Eye,
  Loader2,
  Megaphone,
  Search,
  ShieldAlert,
  UserCheck,
  UserX,
  X,
} from "lucide-react";
import type {
  AnnouncementItem,
  Division,
  VolunteerProfile,
} from "@/types/database";
import { Badge, Button, Card } from "@/components/ui/primitives";
import { formatDateIndo } from "@/lib/utils";

interface AuditLogRow {
  id: string;
  actor_email: string;
  action: string;
  target_table: string | null;
  created_at: string;
}

export function PengurusDashboardClient({
  stats,
  initialVolunteers,
  divisions,
  initialAnnouncements,
  auditLogs,
}: {
  stats: {
    totalUsers: number;
    totalPengurus: number;
    totalKontributor: number;
    totalRelawan: number;
    pendingVolunteers: number;
    activeVolunteers: number;
    inactiveVolunteers: number;
    totalPrograms: number;
    upcomingSchedules: number;
    totalWorkPlans: number;
  };
  initialVolunteers: VolunteerProfile[];
  divisions: Division[];
  initialAnnouncements: AnnouncementItem[];
  auditLogs: AuditLogRow[];
}) {
  const [volunteers, setVolunteers] =
    useState<VolunteerProfile[]>(initialVolunteers);
  const [announcements, setAnnouncements] =
    useState<AnnouncementItem[]>(initialAnnouncements);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedVol, setSelectedVol] = useState<VolunteerProfile | null>(null);
  const [selectedDivisionId, setSelectedDivisionId] = useState<string>("");
  const [actionReason, setActionReason] = useState("");
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [msg, setMsg] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // Pengumuman Form
  const [annForm, setAnnForm] = useState({
    title: "",
    content: "",
    target_role: "all",
    is_pinned: false,
  });
  const [savingAnn, setSavingAnn] = useState(false);

  const filteredVolunteers = useMemo(() => {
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
      if (statusFilter === "pending" && v.verification_status !== "pending")
        return false;
      if (statusFilter === "active" && v.membership_status !== "active")
        return false;
      if (statusFilter === "inactive" && v.membership_status !== "inactive")
        return false;
      return true;
    });
  }, [volunteers, search, statusFilter]);

  const handleVerifyAction = async (
    volId: string,
    action: "approve_and_activate" | "reject" | "deactivate" | "activate"
  ) => {
    setProcessingId(volId);
    setMsg(null);
    try {
      const res = await fetch("/api/portal/volunteers/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          volunteerId: volId,
          action,
          reason: actionReason,
          divisionId: selectedDivisionId || undefined,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setMsg({ type: "error", text: json.error || "Gagal memproses aksi." });
      } else if (json.data) {
        setVolunteers((prev) =>
          prev.map((v) => (v.id === json.data.id ? json.data : v))
        );
        if (selectedVol?.id === json.data.id) {
          setSelectedVol(json.data);
        }
        setMsg({
          type: "success",
          text: `Status relawan diperbarui${
            json.data.volunteer_code
              ? ` (ID Relawan: ${json.data.volunteer_code})`
              : ""
          }.`,
        });
        setActionReason("");
      }
    } catch {
      setMsg({ type: "error", text: "Gangguan jaringan." });
    } finally {
      setProcessingId(null);
    }
  };

  const handleCreateAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingAnn(true);
    try {
      const res = await fetch("/api/portal/actions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "create_announcement",
          payload: annForm,
        }),
      });
      const json = await res.json();
      if (res.ok && json.data) {
        setAnnouncements((prev) => [json.data, ...prev]);
        setAnnForm({
          title: "",
          content: "",
          target_role: "all",
          is_pinned: false,
        });
        setMsg({ type: "success", text: "Pengumuman berhasil dipublikasikan." });
      }
    } finally {
      setSavingAnn(false);
    }
  };

  const exportCsv = () => {
    const headers = [
      "ID Relawan",
      "Nama Lengkap",
      "Instansi",
      "WhatsApp",
      "Email",
      "Divisi",
      "Status Verifikasi",
      "Status Keanggotaan",
      "Tanggal Daftar",
    ];
    const rows = filteredVolunteers.map((v) =>
      [
        v.volunteer_code || "-",
        v.full_name,
        v.institution,
        v.whatsapp,
        v.email,
        v.division?.name || v.preferred_division,
        v.verification_status,
        v.membership_status,
        v.created_at,
      ]
        .map((c) => `"${String(c).replace(/"/g, '""')}"`)
        .join(",")
    );
    const blob = new Blob(["\uFEFF" + [headers.join(","), ...rows].join("\n")], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `data-relawan-gm-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const statCards = [
    { label: "Total Pengguna", value: stats.totalUsers },
    { label: "Pengurus", value: stats.totalPengurus },
    { label: "Kontributor", value: stats.totalKontributor },
    { label: "Relawan Aktif", value: stats.activeVolunteers },
    { label: "Menunggu Verifikasi", value: stats.pendingVolunteers },
    { label: "Relawan Nonaktif", value: stats.inactiveVolunteers },
    { label: "Total Program", value: stats.totalPrograms },
    { label: "Agenda Mendatang", value: stats.upcomingSchedules },
    { label: "Rencana Kerja", value: stats.totalWorkPlans },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Badge variant="blue" className="mb-2">
            Panel Manajemen Pengurus
          </Badge>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0F294A]">
            Dashboard Pengurus &amp; Organisasi
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Verifikasi pendaftar relawan, penerbitan ID Relawan otomatis,
            pengumuman internal, dan monitoring aktivitas.
          </p>
        </div>
        <Button onClick={exportCsv} variant="primary">
          <Download className="h-4 w-4" />
          <span>Ekspor Data Relawan (CSV)</span>
        </Button>
      </div>

      {/* Statistik Organisasi */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {statCards.map((s) => (
          <Card key={s.label} className="p-4">
            <div className="text-[11px] font-bold uppercase text-slate-400">
              {s.label}
            </div>
            <div className="mt-1 text-2xl font-extrabold text-[#0F294A]">
              {s.value}
            </div>
          </Card>
        ))}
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

      {/* Manajemen Pendaftaran & Relawan */}
      <Card className="p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <h2 className="text-lg font-extrabold text-[#0F294A]">
            Manajemen Pendaftaran &amp; Keanggotaan Relawan
          </h2>
          <div className="flex flex-wrap gap-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari nama, ID, instansi..."
                className="rounded-xl border border-slate-200 pl-9 pr-3 py-2 text-xs outline-none focus:border-[#1E88E5]"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold outline-none"
            >
              <option value="all">Semua Status</option>
              <option value="pending">Menunggu Verifikasi</option>
              <option value="active">Relawan Aktif</option>
              <option value="inactive">Nonaktif</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Relawan</th>
                <th className="px-4 py-3">ID Relawan</th>
                <th className="px-4 py-3">Instansi &amp; Kontak</th>
                <th className="px-4 py-3">Verifikasi</th>
                <th className="px-4 py-3">Keanggotaan</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredVolunteers.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-10 text-center text-slate-500"
                  >
                    Belum ada data relawan untuk filter ini.
                  </td>
                </tr>
              ) : (
                filteredVolunteers.map((v) => (
                  <tr key={v.id} className="hover:bg-slate-50/60">
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-xl overflow-hidden bg-slate-200 shrink-0">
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
                          <div className="text-[11px] text-slate-400">
                            Daftar: {formatDateIndo(v.created_at)}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 font-mono text-xs font-bold text-[#1E88E5]">
                      {v.volunteer_code || "-"}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-600">
                      <div className="font-semibold">{v.institution}</div>
                      <div>{v.whatsapp}</div>
                    </td>
                    <td className="px-4 py-3.5">
                      <Badge
                        variant={
                          v.verification_status === "approved"
                            ? "green"
                            : v.verification_status === "pending"
                            ? "orange"
                            : "default"
                        }
                      >
                        {v.verification_status}
                      </Badge>
                    </td>
                    <td className="px-4 py-3.5">
                      <Badge
                        variant={
                          v.membership_status === "active" ? "blue" : "default"
                        }
                      >
                        {v.membership_status}
                      </Badge>
                    </td>
                    <td className="px-4 py-3.5 text-right space-x-1.5 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedVol(v);
                          setSelectedDivisionId(v.division_id || "");
                        }}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-[#0F294A] hover:bg-slate-100 cursor-pointer"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        <span>Detail</span>
                      </button>
                      {v.membership_status !== "active" ? (
                        <button
                          type="button"
                          disabled={processingId === v.id}
                          onClick={() =>
                            handleVerifyAction(v.id, "approve_and_activate")
                          }
                          className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-xs font-bold text-white hover:bg-emerald-700 cursor-pointer disabled:opacity-50"
                        >
                          {processingId === v.id ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <UserCheck className="h-3.5 w-3.5" />
                          )}
                          <span>Setujui &amp; Aktifkan</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={processingId === v.id}
                          onClick={() => handleVerifyAction(v.id, "deactivate")}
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

      {/* Modal Detail & Verifikasi Relawan */}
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
                  <h3 className="text-xl font-extrabold text-[#0F294A]">
                    {selectedVol.full_name}
                  </h3>
                  <p className="text-xs text-slate-500">
                    ID: {selectedVol.volunteer_code || "Belum diterbitkan"} &bull;{" "}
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
                  ? "Disetujui oleh relawan"
                  : "Tidak disetujui"}
              </div>
            </div>

            <div className="space-y-2 text-xs text-slate-700">
              <div>
                <strong>Alasan Mendaftar:</strong>{" "}
                {selectedVol.motivation_reason}
              </div>
              <div>
                <strong>Kontribusi:</strong>{" "}
                {selectedVol.motivation_contribution}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-200">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Tetapkan Divisi Penugasan
                </label>
                <select
                  value={selectedDivisionId}
                  onChange={(e) => setSelectedDivisionId(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs outline-none"
                >
                  <option value="">-- Pilih Divisi --</option>
                  {divisions.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Catatan / Alasan Perubahan Status
                </label>
                <input
                  type="text"
                  value={actionReason}
                  onChange={(e) => setActionReason(e.target.value)}
                  placeholder="Catatan verifikasi pengurus..."
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-2 justify-end pt-2">
              <Button
                variant="danger"
                size="sm"
                onClick={() => handleVerifyAction(selectedVol.id, "reject")}
              >
                Tolak Pendaftaran
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={() =>
                  handleVerifyAction(selectedVol.id, "approve_and_activate")
                }
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>Setujui &amp; Aktifkan Relawan</span>
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Pengumuman & Audit Log */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card className="p-6 space-y-4">
          <h2 className="flex items-center gap-2 text-base font-extrabold text-[#0F294A]">
            <Megaphone className="h-5 w-5 text-[#F97316]" />
            <span>Buat Pengumuman Internal</span>
          </h2>
          <form onSubmit={handleCreateAnnouncement} className="space-y-3">
            <input
              type="text"
              required
              placeholder="Judul pengumuman..."
              value={annForm.title}
              onChange={(e) =>
                setAnnForm({ ...annForm, title: e.target.value })
              }
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none"
            />
            <textarea
              required
              rows={3}
              placeholder="Isi pengumuman untuk relawan / kontributor / pengurus..."
              value={annForm.content}
              onChange={(e) =>
                setAnnForm({ ...annForm, content: e.target.value })
              }
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none"
            />
            <div className="flex items-center justify-between gap-3">
              <select
                value={annForm.target_role}
                onChange={(e) =>
                  setAnnForm({ ...annForm, target_role: e.target.value })
                }
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold"
              >
                <option value="all">Semua Anggota</option>
                <option value="relawan">Khusus Relawan</option>
                <option value="kontributor">Khusus Kontributor</option>
                <option value="pengurus">Khusus Pengurus</option>
              </select>
              <Button type="submit" variant="accent" size="sm" disabled={savingAnn}>
                Publikasikan Pengumuman
              </Button>
            </div>
          </form>

          {announcements.length > 0 && (
            <div className="pt-3 border-t border-slate-100 space-y-2">
              {announcements.slice(0, 3).map((a) => (
                <div key={a.id} className="text-xs">
                  <span className="font-bold text-[#0F294A]">{a.title}</span>{" "}
                  <span className="text-slate-400">
                    ({formatDateIndo(a.created_at)})
                  </span>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card className="p-6 space-y-4">
          <h2 className="flex items-center gap-2 text-base font-extrabold text-[#0F294A]">
            <ShieldAlert className="h-5 w-5 text-[#1E88E5]" />
            <span>Audit Log Aktivitas Terbaru</span>
          </h2>
          <div className="divide-y divide-slate-100 max-h-72 overflow-y-auto">
            {auditLogs.length === 0 ? (
              <p className="text-sm text-slate-500">Belum ada log aktivitas.</p>
            ) : (
              auditLogs.map((log) => (
                <div key={log.id} className="py-2.5 text-xs">
                  <div className="font-bold text-[#0F294A]">{log.action}</div>
                  <div className="text-slate-500">
                    {log.actor_email} &bull;{" "}
                    {new Date(log.created_at).toLocaleString("id-ID")}
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
