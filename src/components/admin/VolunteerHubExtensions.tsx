"use client";

import React, { useState } from "react";
import {
  Award,
  Calendar,
  CheckCircle2,
  ClipboardList,
  Clock,
  MapPin,
  Plus,
  Trash2,
  Users,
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
import { Badge, Button, Card } from "@/components/ui/primitives";
import { formatDateIndo } from "@/lib/utils";

export interface WorkPlanConfirmationRow {
  id: string;
  work_plan_id: string;
  user_id: string;
  can_participate: boolean;
  commitment_statement: boolean;
  notes: string;
  confirmed_by_pengurus: boolean;
  volunteer_name?: string;
  volunteer_code?: string | null;
}

export function ScheduleTab({
  initialSchedules,
  programs,
}: {
  initialSchedules: ActivitySchedule[];
  programs: Program[];
}) {
  const [schedules, setSchedules] =
    useState<ActivitySchedule[]>(initialSchedules);
  const [msg, setMsg] = useState<string | null>(null);
  const [form, setForm] = useState({
    title: "",
    program_id: programs[0]?.id || "",
    event_date: new Date().toISOString().slice(0, 10),
    start_time: "08:00",
    end_time: "11:00",
    location: "",
    meeting_point: "",
    equipment_notes: "",
    volunteer_quota: 20,
    pic_name: "",
    description: "",
  });

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    const res = await fetch("/api/portal/actions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "create_schedule",
        payload: {
          ...form,
          program_id: form.program_id || null,
          volunteer_quota: Number(form.volunteer_quota || 0),
          status: "upcoming",
        },
      }),
    });
    const json = await res.json();
    if (res.ok && json.data) {
      setSchedules((prev) => [...prev, json.data]);
      setForm({
        title: "",
        program_id: programs[0]?.id || "",
        event_date: new Date().toISOString().slice(0, 10),
        start_time: "08:00",
        end_time: "11:00",
        location: "",
        meeting_point: "",
        equipment_notes: "",
        volunteer_quota: 20,
        pic_name: "",
        description: "",
      });
      setMsg("Jadwal Kegiatan detail berhasil ditambahkan & dikirim ke relawan.");
    } else {
      setMsg(json.error || "Gagal menyimpan jadwal.");
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Hapus jadwal ini?")) return;
    const res = await fetch("/api/portal/actions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "delete_schedule", payload: { id } }),
    });
    if (res.ok) {
      setSchedules((prev) => prev.filter((s) => s.id !== id));
    }
  };

  return (
    <div className="space-y-6">
      {msg && (
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm font-medium text-emerald-800">
          {msg}
        </div>
      )}

      <Card className="p-6 space-y-4">
        <h2 className="flex items-center gap-2 text-base font-extrabold text-[#0F294A]">
          <Calendar className="h-5 w-5 text-[#1E88E5]" />
          <span>Tambah Jadwal Kegiatan Gresik Mengajar (Detail)</span>
        </h2>
        <form onSubmit={handleCreate} className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              required
              placeholder="Nama Kegiatan *"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none"
            />
            <select
              value={form.program_id}
              onChange={(e) => setForm({ ...form, program_id: e.target.value })}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none"
            >
              <option value="">Kegiatan Umum (Tanpa Program)</option>
              {programs.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <input
              type="date"
              required
              value={form.event_date}
              onChange={(e) => setForm({ ...form, event_date: e.target.value })}
              className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
            <input
              type="time"
              value={form.start_time}
              onChange={(e) => setForm({ ...form, start_time: e.target.value })}
              className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
            <input
              type="time"
              value={form.end_time}
              onChange={(e) => setForm({ ...form, end_time: e.target.value })}
              className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
            <input
              type="number"
              min={1}
              placeholder="Kuota Relawan"
              value={form.volunteer_quota}
              onChange={(e) =>
                setForm({ ...form, volunteer_quota: Number(e.target.value) })
              }
              className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="text"
              required
              placeholder="Lokasi Lengkap Kegiatan *"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              className="rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
            />
            <input
              type="text"
              placeholder="Titik Kumpul (Meeting Point)"
              value={form.meeting_point}
              onChange={(e) =>
                setForm({ ...form, meeting_point: e.target.value })
              }
              className="rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
            />
            <input
              type="text"
              placeholder="Penanggung Jawab (PIC)"
              value={form.pic_name}
              onChange={(e) => setForm({ ...form, pic_name: e.target.value })}
              className="rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <textarea
              rows={2}
              placeholder="Deskripsi detail agenda & teknis kegiatan..."
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
              className="rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
            />
            <textarea
              rows={2}
              placeholder="Perlengkapan / Dresscode / Catatan Persiapan Relawan..."
              value={form.equipment_notes}
              onChange={(e) =>
                setForm({ ...form, equipment_notes: e.target.value })
              }
              className="rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
            />
          </div>
          <Button type="submit" variant="accent" size="sm">
            <Plus className="h-4 w-4" />
            <span>Simpan &amp; Terbitkan Jadwal Detail</span>
          </Button>
        </form>
      </Card>

      <div className="space-y-3">
        {schedules.map((s) => (
          <Card
            key={s.id}
            className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="blue">{s.status}</Badge>
                <span className="inline-flex items-center gap-1 text-xs font-bold text-[#F97316]">
                  <Clock className="h-3.5 w-3.5" />
                  {formatDateIndo(s.event_date)} ({s.start_time} – {s.end_time})
                </span>
                {s.volunteer_quota ? (
                  <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                    <Users className="h-3.5 w-3.5" /> Kuota {s.volunteer_quota}{" "}
                    Relawan
                  </span>
                ) : null}
              </div>
              <h3 className="font-bold text-[#0F294A]">{s.title}</h3>
              <p className="text-xs text-slate-600">{s.description}</p>
              <div className="text-xs text-slate-500 flex flex-wrap gap-3">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5" /> {s.location}
                </span>
                {s.meeting_point && <span>Titik Kumpul: {s.meeting_point}</span>}
                {s.equipment_notes && <span>Catatan: {s.equipment_notes}</span>}
              </div>
            </div>
            <button
              type="button"
              onClick={() => handleDelete(s.id)}
              className="rounded-lg border border-slate-200 p-2 text-red-600 hover:bg-red-50 cursor-pointer self-start"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </Card>
        ))}
      </div>
    </div>
  );
}

export function WorkPlanTab({
  initialPlans,
  divisions,
  initialConfirmations,
}: {
  initialPlans: WorkPlan[];
  divisions: Division[];
  initialConfirmations: WorkPlanConfirmationRow[];
}) {
  const [plans, setPlans] = useState<WorkPlan[]>(initialPlans);
  const [confirmations, setConfirmations] =
    useState<WorkPlanConfirmationRow[]>(initialConfirmations);
  const [msg, setMsg] = useState<string | null>(null);
  const [form, setForm] = useState({
    title: "",
    objectives: "",
    success_indicators: "",
    schedule_text: "",
    pic_name: "",
    division_id: divisions[0]?.id || "",
  });

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/portal/actions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "create_work_plan",
        payload: {
          ...form,
          division_id: form.division_id || null,
          status: "approved",
          progress_percent: 0,
        },
      }),
    });
    const json = await res.json();
    if (res.ok && json.data) {
      setPlans((prev) => [json.data, ...prev]);
      setForm({
        title: "",
        objectives: "",
        success_indicators: "",
        schedule_text: "",
        pic_name: "",
        division_id: divisions[0]?.id || "",
      });
      setMsg("Rencana Kerja ditambahkan & terbuka untuk konfirmasi relawan.");
    }
  };

  const handleConfirmVolunteer = async (
    confId: string,
    confirmed: boolean
  ) => {
    const res = await fetch("/api/portal/actions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "pengurus_confirm_volunteer",
        payload: { confirmation_id: confId, confirmed_by_pengurus: confirmed },
      }),
    });
    if (res.ok) {
      setConfirmations((prev) =>
        prev.map((c) =>
          c.id === confId ? { ...c, confirmed_by_pengurus: confirmed } : c
        )
      );
      setMsg("Status konfirmasi kehadiran relawan diperbarui.");
    }
  };

  return (
    <div className="space-y-6">
      {msg && (
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm font-medium text-emerald-800">
          {msg}
        </div>
      )}

      <Card className="p-6 space-y-4">
        <h2 className="flex items-center gap-2 text-base font-extrabold text-[#0F294A]">
          <ClipboardList className="h-5 w-5 text-[#F97316]" />
          <span>Tambah RENCANA KERJA GRESIK MENGAJAR</span>
        </h2>
        <form onSubmit={handleCreate} className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              required
              placeholder="Nama Program / Rencana Kerja *"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none"
            />
            <select
              value={form.division_id}
              onChange={(e) =>
                setForm({ ...form, division_id: e.target.value })
              }
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none"
            >
              {divisions.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>
          <textarea
            rows={2}
            required
            placeholder="Tujuan & Sasaran Kegiatan *"
            value={form.objectives}
            onChange={(e) => setForm({ ...form, objectives: e.target.value })}
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
          />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="text"
              placeholder="Indikator Keberhasilan"
              value={form.success_indicators}
              onChange={(e) =>
                setForm({ ...form, success_indicators: e.target.value })
              }
              className="rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
            />
            <input
              type="text"
              placeholder="Jadwal Pelaksanaan"
              value={form.schedule_text}
              onChange={(e) =>
                setForm({ ...form, schedule_text: e.target.value })
              }
              className="rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
            />
            <input
              type="text"
              placeholder="Penanggung Jawab (PIC)"
              value={form.pic_name}
              onChange={(e) => setForm({ ...form, pic_name: e.target.value })}
              className="rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
            />
          </div>
          <Button type="submit" variant="primary" size="sm">
            <Plus className="h-4 w-4" />
            <span>Terbitkan Rencana Kerja</span>
          </Button>
        </form>
      </Card>

      {/* Daftar Rencana Kerja + Relawan yang Konfirmasi */}
      <div className="space-y-4">
        {plans.map((p) => {
          const planConfs = confirmations.filter(
            (c) => c.work_plan_id === p.id
          );
          return (
            <Card key={p.id} className="p-5 space-y-4">
              <div>
                <Badge variant="blue" className="mb-1.5">
                  {p.status}
                </Badge>
                <h3 className="font-bold text-[#0F294A]">{p.title}</h3>
                <p className="text-xs text-slate-600 mt-1">{p.objectives}</p>
              </div>

              <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-2">
                <div className="text-xs font-extrabold uppercase text-slate-500">
                  Konfirmasi &amp; Komitmen Relawan ({planConfs.length})
                </div>
                {planConfs.length === 0 ? (
                  <p className="text-xs text-slate-400">
                    Belum ada relawan yang mengirimkan konfirmasi kesiapan.
                  </p>
                ) : (
                  <div className="divide-y divide-slate-200">
                    {planConfs.map((c) => (
                      <div
                        key={c.id}
                        className="py-2 flex flex-wrap items-center justify-between gap-2 text-xs"
                      >
                        <div>
                          <span className="font-bold text-[#0F294A]">
                            {c.volunteer_name || "Relawan"}
                          </span>{" "}
                          <span className="text-slate-400 font-mono">
                            ({c.volunteer_code || "-"})
                          </span>
                          <div className="text-slate-600">
                            Pilihan:{" "}
                            <strong>
                              {c.can_participate
                                ? "Siap Mengikuti (Komitmen Disetujui)"
                                : "Tidak Bisa Mengikuti"}
                            </strong>
                            {c.notes ? ` — "${c.notes}"` : ""}
                          </div>
                        </div>
                        {c.can_participate && (
                          <button
                            type="button"
                            onClick={() =>
                              handleConfirmVolunteer(
                                c.id,
                                !c.confirmed_by_pengurus
                              )
                            }
                            className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-bold cursor-pointer ${
                              c.confirmed_by_pengurus
                                ? "bg-emerald-600 text-white"
                                : "bg-white border border-slate-300 text-slate-700 hover:bg-emerald-50"
                            }`}
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            <span>
                              {c.confirmed_by_pengurus
                                ? "Terkonfirmasi Pengurus"
                                : "Konfirmasi Kehadiran"}
                            </span>
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

export function CertificateTab({
  confirmedVolunteers,
  initialContributions,
  initialCertificates,
}: {
  confirmedVolunteers: VolunteerProfile[];
  initialContributions: ContributionHistory[];
  initialCertificates: Certificate[];
}) {
  const [contributions, setContributions] =
    useState<ContributionHistory[]>(initialContributions);
  const [certificates, setCertificates] =
    useState<Certificate[]>(initialCertificates);
  const [msg, setMsg] = useState<string | null>(null);
  const [form, setForm] = useState({
    user_id: confirmedVolunteers[0]?.user_id || "",
    activity_name: "",
    activity_date: new Date().toISOString().slice(0, 10),
    role_position: "Relawan Pengajar",
    service_hours: 4,
    certificate_title: "Sertifikat Partisipasi Relawan Gresik Mengajar",
  });

  const handleIssue = async (e: React.FormEvent) => {
    e.preventDefault();
    const vol = confirmedVolunteers.find((v) => v.user_id === form.user_id);
    if (!vol) return;

    const res = await fetch("/api/portal/actions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "record_contribution",
        payload: {
          user_id: vol.user_id,
          activity_name: form.activity_name,
          activity_date: form.activity_date,
          role_position: form.role_position,
          attendance: "Hadir (Terkonfirmasi)",
          service_hours: Number(form.service_hours),
        },
      }),
    });
    const json = await res.json();
    if (res.ok && json.data) {
      setContributions((prev) => [json.data, ...prev]);

      const certRes = await fetch("/api/portal/actions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "issue_certificate",
          payload: {
            user_id: vol.user_id,
            title: form.certificate_title,
            recipient_name: vol.full_name,
            volunteer_code: vol.volunteer_code,
            service_hours: Number(form.service_hours),
          },
        }),
      });
      const certJson = await certRes.json();
      if (certRes.ok && certJson.data) {
        setCertificates((prev) => [certJson.data, ...prev]);
        setMsg(
          `Partisipasi & Sertifikat Digital (${certJson.data.certificate_code}) berhasil diterbitkan untuk ${vol.full_name}. Relawan kini dapat mengunduhnya di menu Partisipasi & Sertifikat.`
        );
      }
    }
  };

  return (
    <div className="space-y-6">
      {msg && (
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm font-medium text-emerald-800">
          {msg}
        </div>
      )}

      <Card className="p-6 space-y-4">
        <h2 className="flex items-center gap-2 text-base font-extrabold text-[#0F294A]">
          <Award className="h-5 w-5 text-emerald-600" />
          <span>
            Catat Riwayat Partisipasi &amp; Terbitkan Sertifikat Digital
          </span>
        </h2>
        <p className="text-xs text-slate-500">
          Hanya relawan aktif yang telah dikonfirmasi oleh pengurus yang dapat
          dipilih untuk menerima riwayat partisipasi dan sertifikat digital.
        </p>

        {confirmedVolunteers.length === 0 ? (
          <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 text-xs text-amber-900">
            Belum ada relawan aktif yang terkonfirmasi. Terima relawan di tab{" "}
            <strong>Verifikasi Relawan</strong> atau konfirmasi kesiapan di tab{" "}
            <strong>Rencana Kerja</strong>.
          </div>
        ) : (
          <form onSubmit={handleIssue} className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <select
                value={form.user_id}
                onChange={(e) => setForm({ ...form, user_id: e.target.value })}
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
              >
                {confirmedVolunteers.map((v) => (
                  <option key={v.id} value={v.user_id}>
                    {v.full_name} ({v.volunteer_code})
                  </option>
                ))}
              </select>
              <input
                type="text"
                required
                placeholder="Nama Kegiatan *"
                value={form.activity_name}
                onChange={(e) =>
                  setForm({ ...form, activity_name: e.target.value })
                }
                className="rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
              />
              <input
                type="number"
                min={1}
                placeholder="Jam Pengabdian"
                value={form.service_hours}
                onChange={(e) =>
                  setForm({ ...form, service_hours: Number(e.target.value) })
                }
                className="rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                placeholder="Posisi / Tugas"
                value={form.role_position}
                onChange={(e) =>
                  setForm({ ...form, role_position: e.target.value })
                }
                className="rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
              />
              <input
                type="date"
                value={form.activity_date}
                onChange={(e) =>
                  setForm({ ...form, activity_date: e.target.value })
                }
                className="rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
              />
              <input
                type="text"
                required
                placeholder="Judul Sertifikat"
                value={form.certificate_title}
                onChange={(e) =>
                  setForm({ ...form, certificate_title: e.target.value })
                }
                className="rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
              />
            </div>
            <Button type="submit" variant="primary" size="sm">
              <Plus className="h-4 w-4" />
              <span>Simpan Partisipasi &amp; Terbitkan Sertifikat</span>
            </Button>
          </form>
        )}
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="p-5 space-y-3">
          <h3 className="font-bold text-sm text-[#0F294A]">
            Sertifikat Diterbitkan ({certificates.length})
          </h3>
          <div className="divide-y divide-slate-100 max-h-60 overflow-y-auto text-xs">
            {certificates.map((c) => (
              <div key={c.id} className="py-2 flex justify-between">
                <div>
                  <div className="font-bold text-[#0F294A]">
                    {c.recipient_name}
                  </div>
                  <div className="text-slate-500">{c.title}</div>
                </div>
                <Badge variant="blue">{c.certificate_code}</Badge>
              </div>
            ))}
          </div>
        </Card>
        <Card className="p-5 space-y-3">
          <h3 className="font-bold text-sm text-[#0F294A]">
            Riwayat Partisipasi Tercatat ({contributions.length})
          </h3>
          <div className="divide-y divide-slate-100 max-h-60 overflow-y-auto text-xs">
            {contributions.map((c) => (
              <div key={c.id} className="py-2 flex justify-between">
                <div>
                  <div className="font-bold text-[#0F294A]">
                    {c.activity_name}
                  </div>
                  <div className="text-slate-500">
                    {c.role_position} &bull; {formatDateIndo(c.activity_date)}
                  </div>
                </div>
                <Badge variant="green">{c.service_hours} Jam</Badge>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
