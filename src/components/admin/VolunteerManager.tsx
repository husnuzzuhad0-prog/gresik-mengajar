"use client";

import React, { useState } from "react";
import { Download, Trash2 } from "lucide-react";
import type { Volunteer, VolunteerStatus } from "@/types/database";
import { adminCrud } from "@/lib/admin-api";
import { formatDateIndo } from "@/lib/utils";
import { Badge, Button, Card } from "@/components/ui/primitives";

export function VolunteerManager({
  initialVolunteers,
}: {
  initialVolunteers: Volunteer[];
}) {
  const [volunteers, setVolunteers] = useState<Volunteer[]>(initialVolunteers);
  const [filter, setFilter] = useState<string>("all");

  const updateStatus = async (id: string, status: VolunteerStatus) => {
    const { data, error } = await adminCrud<Volunteer>({
      table: "volunteers",
      action: "update",
      id,
      payload: { status },
    });
    if (!error && data) {
      setVolunteers((prev) => prev.map((v) => (v.id === id ? data : v)));
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Hapus data relawan ini?")) return;
    const { error } = await adminCrud({
      table: "volunteers",
      action: "delete",
      id,
    });
    if (!error) {
      setVolunteers((prev) => prev.filter((v) => v.id !== id));
    }
  };

  const exportCsv = () => {
    const headers = [
      "Nama Lengkap",
      "Email",
      "WhatsApp",
      "Domisili",
      "Pendidikan/Pekerjaan",
      "Motivasi",
      "Status",
      "Tanggal Daftar",
    ];
    const rows = volunteers.map((v) =>
      [
        v.full_name,
        v.email,
        v.whatsapp,
        v.domicile,
        v.education_occupation,
        v.motivation.replace(/[\r\n]+/g, " "),
        v.status,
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

  const filtered =
    filter === "all"
      ? volunteers
      : volunteers.filter((v) => v.status === filter);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#0F294A]">
            Manajemen Relawan
          </h1>
          <p className="text-sm text-slate-500">
            Kelola data pendaftar relawan, ubah status seleksi, dan ekspor data
            ke Excel/CSV.
          </p>
        </div>
        <Button onClick={exportCsv} variant="primary">
          <Download className="h-4 w-4" />
          <span>Ekspor CSV / Excel</span>
        </Button>
      </div>

      <div className="flex flex-wrap gap-2">
        {["all", "pending", "reviewed", "accepted", "rejected"].map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setFilter(st)}
            className={`rounded-full px-4 py-1.5 text-xs font-bold capitalize cursor-pointer ${
              filter === st
                ? "bg-[#0F294A] text-white"
                : "bg-white border border-slate-200 text-slate-700"
            }`}
          >
            {st === "all" ? "Semua" : st}
          </button>
        ))}
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs font-bold uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3.5">Pendaftar</th>
                <th className="px-5 py-3.5">Kontak & Domisili</th>
                <th className="px-5 py-3.5">Motivasi</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-5 py-10 text-center text-slate-500"
                  >
                    Belum ada pendaftar relawan.
                  </td>
                </tr>
              ) : (
                filtered.map((v) => (
                  <tr key={v.id} className="hover:bg-slate-50/50">
                    <td className="px-5 py-4">
                      <div className="font-bold text-[#0F294A]">
                        {v.full_name}
                      </div>
                      <div className="text-xs text-slate-500">
                        {v.education_occupation}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {formatDateIndo(v.created_at)}
                      </div>
                    </td>
                    <td className="px-5 py-4 text-xs text-slate-600">
                      <div>{v.email}</div>
                      <div className="font-semibold text-emerald-700">
                        {v.whatsapp}
                      </div>
                      <div>{v.domicile}</div>
                    </td>
                    <td className="px-5 py-4 text-xs text-slate-600 max-w-xs">
                      <p className="line-clamp-3">{v.motivation}</p>
                    </td>
                    <td className="px-5 py-4">
                      <select
                        value={v.status}
                        onChange={(e) =>
                          updateStatus(v.id, e.target.value as VolunteerStatus)
                        }
                        className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold outline-none"
                      >
                        <option value="pending">Pending</option>
                        <option value="reviewed">Ditinjau</option>
                        <option value="accepted">Diterima</option>
                        <option value="rejected">Ditolak</option>
                      </select>
                      <div className="mt-1">
                        <Badge
                          variant={
                            v.status === "accepted"
                              ? "green"
                              : v.status === "pending"
                              ? "orange"
                              : "default"
                          }
                          className="text-[10px]"
                        >
                          {v.status}
                        </Badge>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => handleDelete(v.id)}
                        className="rounded-lg border border-slate-200 p-2 text-red-600 hover:bg-red-50 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
