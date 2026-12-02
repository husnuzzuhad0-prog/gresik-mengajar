"use client";

import React, { useState } from "react";
import { Award, Clock, Plus, Printer, X } from "lucide-react";
import type {
  Certificate,
  ContributionHistory,
  DomsRole,
  VolunteerProfile,
} from "@/types/database";
import { Badge, Button, Card } from "@/components/ui/primitives";
import { formatDateIndo } from "@/lib/utils";

export function ParticipationClient({
  initialContributions,
  initialCertificates,
  volunteers,
  activeRole,
}: {
  initialContributions: ContributionHistory[];
  initialCertificates: Certificate[];
  volunteers: VolunteerProfile[];
  activeRole: DomsRole;
}) {
  const isPengurus = activeRole === "pengurus" || activeRole === "super_admin";
  const [contributions, setContributions] =
    useState<ContributionHistory[]>(initialContributions);
  const [certificates, setCertificates] =
    useState<Certificate[]>(initialCertificates);
  const [printCert, setPrintCert] = useState<Certificate | null>(null);
  const [showIssue, setShowIssue] = useState(false);

  const [form, setForm] = useState({
    user_id: volunteers[0]?.user_id || "",
    activity_name: "",
    activity_date: new Date().toISOString().slice(0, 10),
    role_position: "Relawan Pengajar",
    service_hours: 4,
    issue_certificate: true,
    certificate_title: "Sertifikat Pengabdian Relawan Gresik Mengajar",
  });

  const totalHours = contributions.reduce(
    (sum, c) => sum + Number(c.service_hours || 0),
    0
  );

  const handleRecord = async (e: React.FormEvent) => {
    e.preventDefault();
    const targetVol = volunteers.find((v) => v.user_id === form.user_id);
    if (!targetVol) return;

    const res = await fetch("/api/portal/actions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "record_contribution",
        payload: {
          user_id: form.user_id,
          activity_name: form.activity_name,
          activity_date: form.activity_date,
          role_position: form.role_position,
          attendance: "Hadir",
          service_hours: Number(form.service_hours),
        },
      }),
    });
    const json = await res.json();
    if (res.ok && json.data) {
      setContributions((prev) => [json.data, ...prev]);

      if (form.issue_certificate) {
        const certRes = await fetch("/api/portal/actions", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "issue_certificate",
            payload: {
              user_id: form.user_id,
              title: form.certificate_title,
              recipient_name: targetVol.full_name,
              volunteer_code: targetVol.volunteer_code,
              service_hours: Number(form.service_hours),
            },
          }),
        });
        const certJson = await certRes.json();
        if (certRes.ok && certJson.data) {
          setCertificates((prev) => [certJson.data, ...prev]);
        }
      }
      setShowIssue(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#0F294A]">
            Riwayat Partisipasi &amp; Sertifikat Digital
          </h1>
          <p className="text-sm text-slate-500">
            Catatan jam pengabdian, partisipasi kegiatan, dan sertifikat resmi
            Gresik Mengajar.
          </p>
        </div>
        {isPengurus && (
          <Button variant="accent" onClick={() => setShowIssue(!showIssue)}>
            <Plus className="h-4 w-4" />
            <span>Catat Partisipasi &amp; Terbitkan Sertifikat</span>
          </Button>
        )}
      </div>

      {showIssue && isPengurus && (
        <Card className="p-6 border-[#1E88E5]/40">
          <form onSubmit={handleRecord} className="space-y-4">
            <h2 className="font-bold text-[#0F294A]">
              Pencatatan Partisipasi Relawan
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <select
                value={form.user_id}
                onChange={(e) => setForm({ ...form, user_id: e.target.value })}
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
              >
                {volunteers.map((v) => (
                  <option key={v.id} value={v.user_id}>
                    {v.full_name} ({v.volunteer_code || "Calon"})
                  </option>
                ))}
              </select>
              <input
                type="text"
                required
                placeholder="Nama Kegiatan"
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
            <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
              <input
                type="checkbox"
                checked={form.issue_certificate}
                onChange={(e) =>
                  setForm({ ...form, issue_certificate: e.target.checked })
                }
              />
              <span>Terbitkan Sertifikat Digital otomatis</span>
            </label>
            <Button type="submit" variant="primary" size="sm">
              Simpan Partisipasi
            </Button>
          </form>
        </Card>
      )}

      {/* Ringkasan Jam Pengabdian */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="p-5 flex items-center gap-4">
          <Clock className="h-8 w-8 text-[#1E88E5]" />
          <div>
            <div className="text-xs font-bold uppercase text-slate-400">
              Total Jam Pengabdian
            </div>
            <div className="text-2xl font-extrabold text-[#0F294A]">
              {totalHours} Jam
            </div>
          </div>
        </Card>
        <Card className="p-5 flex items-center gap-4">
          <Award className="h-8 w-8 text-[#F97316]" />
          <div>
            <div className="text-xs font-bold uppercase text-slate-400">
              Total Sertifikat
            </div>
            <div className="text-2xl font-extrabold text-[#0F294A]">
              {certificates.length}
            </div>
          </div>
        </Card>
      </div>

      {/* Sertifikat Digital */}
      <div className="space-y-4">
        <h2 className="text-lg font-extrabold text-[#0F294A]">
          Sertifikat Digital
        </h2>
        {certificates.length === 0 ? (
          <Card className="p-8 text-center text-sm text-slate-500">
            Belum ada sertifikat digital yang diterbitkan.
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {certificates.map((cert) => (
              <Card
                key={cert.id}
                className="p-6 border-2 border-[#0F294A]/15 flex items-center justify-between gap-4"
              >
                <div>
                  <Badge variant="blue" className="mb-2">
                    {cert.certificate_code}
                  </Badge>
                  <h3 className="font-extrabold text-[#0F294A]">{cert.title}</h3>
                  <p className="text-xs text-slate-500 mt-1">
                    {cert.recipient_name} &bull; {cert.service_hours} Jam &bull;{" "}
                    {formatDateIndo(cert.issued_at)}
                  </p>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setPrintCert(cert)}
                >
                  <Printer className="h-4 w-4" />
                  <span>Cetak</span>
                </Button>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Tabel Riwayat Partisipasi */}
      <Card className="overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 border-b border-slate-200 text-xs font-bold uppercase text-slate-500">
            <tr>
              <th className="px-5 py-3.5">Kegiatan</th>
              <th className="px-5 py-3.5">Posisi / Tugas</th>
              <th className="px-5 py-3.5">Tanggal</th>
              <th className="px-5 py-3.5">Jam Pengabdian</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {contributions.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-5 py-8 text-center text-slate-500">
                  Belum ada riwayat partisipasi.
                </td>
              </tr>
            ) : (
              contributions.map((c) => (
                <tr key={c.id}>
                  <td className="px-5 py-3.5 font-bold text-[#0F294A]">
                    {c.activity_name}
                  </td>
                  <td className="px-5 py-3.5 text-xs text-slate-600">
                    {c.role_position}
                  </td>
                  <td className="px-5 py-3.5 text-xs text-slate-500">
                    {formatDateIndo(c.activity_date)}
                  </td>
                  <td className="px-5 py-3.5">
                    <Badge variant="green">{c.service_hours} Jam</Badge>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </Card>

      {/* Modal Cetak Sertifikat */}
      {printCert && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 p-4"
          onClick={() => setPrintCert(null)}
        >
          <div
            className="max-w-2xl w-full rounded-3xl bg-white p-10 border-8 border-[#0F294A] text-center space-y-5 shadow-2xl relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setPrintCert(null)}
              className="print:hidden absolute right-4 top-4 text-slate-400 hover:text-slate-700 cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
            <div className="text-xs font-extrabold uppercase tracking-[0.25em] text-[#F97316]">
              KOMUNITAS SOSIAL &amp; PENDIDIKAN GRESIK MENGAJAR
            </div>
            <h2 className="text-3xl font-extrabold text-[#0F294A]">
              SERTIFIKAT PENGABDIAN
            </h2>
            <p className="text-sm text-slate-500">
              Nomor: {printCert.certificate_code}
            </p>
            <p className="text-sm text-slate-600">Diberikan kepada:</p>
            <div className="text-2xl font-extrabold text-[#1E88E5]">
              {printCert.recipient_name}
            </div>
            {printCert.volunteer_code && (
              <div className="text-xs font-mono text-slate-500">
                ID Relawan: {printCert.volunteer_code}
              </div>
            )}
            <p className="text-sm text-slate-700 max-w-lg mx-auto">
              Atas dedikasi dan partisipasi aktif dalam{" "}
              <strong>{printCert.title}</strong> dengan total{" "}
              <strong>{printCert.service_hours} jam pengabdian</strong>.
            </p>
            <div className="pt-6 text-xs text-slate-500">
              Kabupaten Gresik, {formatDateIndo(printCert.issued_at)}
              <div className="mt-4 font-bold text-[#0F294A]">
                {printCert.issued_by}
              </div>
            </div>
            <div className="print:hidden pt-4">
              <Button variant="primary" onClick={() => window.print()}>
                <Printer className="h-4 w-4" />
                <span>Cetak / Simpan sebagai PDF</span>
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
