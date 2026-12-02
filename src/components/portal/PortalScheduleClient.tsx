"use client";

import React, { useMemo, useState } from "react";
import { Calendar, CheckCircle2, Clock, MapPin, Plus, Trash2, XCircle } from "lucide-react";
import type { ActivitySchedule, DomsRole, Program } from "@/types/database";
import { Badge, Button, Card } from "@/components/ui/primitives";
import { formatDateIndo } from "@/lib/utils";

export function PortalScheduleClient({
  initialSchedules,
  programs,
  myConfirmations,
  activeRole,
}: {
  initialSchedules: ActivitySchedule[];
  programs: Program[];
  myConfirmations: Record<string, string>;
  activeRole: DomsRole;
}) {
  const isPengurus = activeRole === "pengurus" || activeRole === "super_admin";
  const [schedules, setSchedules] =
    useState<ActivitySchedule[]>(initialSchedules);
  const [confirmations, setConfirmations] =
    useState<Record<string, string>>(myConfirmations);
  const [viewMode, setViewMode] = useState<"list" | "calendar">("list");
  const [showAdd, setShowAdd] = useState(false);

  const [form, setForm] = useState({
    title: "",
    program_id: programs[0]?.id || "",
    event_date: new Date().toISOString().slice(0, 10),
    start_time: "08:00",
    end_time: "11:00",
    location: "Kabupaten Gresik",
    pic_name: "",
    description: "",
  });

  const handleConfirm = async (
    scheduleId: string,
    confirmation_status: "attending" | "absent"
  ) => {
    const res = await fetch("/api/portal/actions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "confirm_schedule",
        payload: { schedule_id: scheduleId, confirmation_status },
      }),
    });
    if (res.ok) {
      setConfirmations((prev) => ({
        ...prev,
        [scheduleId]: confirmation_status,
      }));
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/portal/actions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "create_schedule",
        payload: {
          ...form,
          program_id: form.program_id || null,
          status: "upcoming",
        },
      }),
    });
    const json = await res.json();
    if (res.ok && json.data) {
      setSchedules((prev) => [...prev, json.data]);
      setShowAdd(false);
      setForm({
        title: "",
        program_id: programs[0]?.id || "",
        event_date: new Date().toISOString().slice(0, 10),
        start_time: "08:00",
        end_time: "11:00",
        location: "Kabupaten Gresik",
        pic_name: "",
        description: "",
      });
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

  // Kalender bulanan sederhana (bulan berjalan)
  const now = new Date();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();

  const eventsByDay = useMemo(() => {
    const map: Record<number, ActivitySchedule[]> = {};
    schedules.forEach((s) => {
      const d = new Date(s.event_date);
      if (d.getMonth() === currentMonth && d.getFullYear() === currentYear) {
        const day = d.getDate();
        map[day] = map[day] || [];
        map[day].push(s);
      }
    });
    return map;
  }, [schedules, currentMonth, currentYear]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#0F294A]">
            Jadwal Kegiatan Gresik Mengajar
          </h1>
          <p className="text-sm text-slate-500">
            Pantau agenda lapangan, konfirmasi kehadiran, dan lihat kalender
            bulanan.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setViewMode("list")}
            className={`rounded-xl px-3.5 py-2 text-xs font-bold cursor-pointer ${
              viewMode === "list"
                ? "bg-[#0F294A] text-white"
                : "bg-white border border-slate-200 text-slate-700"
            }`}
          >
            Daftar Agenda
          </button>
          <button
            type="button"
            onClick={() => setViewMode("calendar")}
            className={`rounded-xl px-3.5 py-2 text-xs font-bold cursor-pointer ${
              viewMode === "calendar"
                ? "bg-[#0F294A] text-white"
                : "bg-white border border-slate-200 text-slate-700"
            }`}
          >
            Kalender Bulanan
          </button>
          {isPengurus && (
            <Button variant="accent" size="sm" onClick={() => setShowAdd(!showAdd)}>
              <Plus className="h-4 w-4" />
              <span>Buat Jadwal</span>
            </Button>
          )}
        </div>
      </div>

      {showAdd && isPengurus && (
        <Card className="p-6 border-[#1E88E5]/40">
          <form onSubmit={handleCreate} className="space-y-4">
            <h2 className="font-bold text-[#0F294A]">Tambah Jadwal Kegiatan</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                required
                placeholder="Nama Kegiatan"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none"
              />
              <select
                value={form.program_id}
                onChange={(e) =>
                  setForm({ ...form, program_id: e.target.value })
                }
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none"
              >
                <option value="">Umum (Tanpa Program)</option>
                {programs.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <input
                type="date"
                required
                value={form.event_date}
                onChange={(e) =>
                  setForm({ ...form, event_date: e.target.value })
                }
                className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
              <input
                type="time"
                value={form.start_time}
                onChange={(e) =>
                  setForm({ ...form, start_time: e.target.value })
                }
                className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
              <input
                type="time"
                value={form.end_time}
                onChange={(e) => setForm({ ...form, end_time: e.target.value })}
                className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
              <input
                type="text"
                placeholder="Penanggung Jawab (PIC)"
                value={form.pic_name}
                onChange={(e) => setForm({ ...form, pic_name: e.target.value })}
                className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                required
                placeholder="Lokasi"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                className="rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
              />
              <input
                type="text"
                placeholder="Deskripsi singkat kegiatan"
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                className="rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
              />
            </div>
            <Button type="submit" variant="primary" size="sm">
              Simpan Jadwal
            </Button>
          </form>
        </Card>
      )}

      {viewMode === "calendar" ? (
        <Card className="p-6">
          <h2 className="font-bold text-[#0F294A] mb-4 flex items-center gap-2">
            <Calendar className="h-5 w-5 text-[#1E88E5]" />
            <span>
              {new Intl.DateTimeFormat("id-ID", {
                month: "long",
                year: "numeric",
              }).format(now)}
            </span>
          </h2>
          <div className="grid grid-cols-7 gap-2">
            {Array.from({ length: daysInMonth }).map((_, idx) => {
              const day = idx + 1;
              const dayEvents = eventsByDay[day] || [];
              return (
                <div
                  key={day}
                  className={`min-h-20 rounded-xl border p-2 text-xs ${
                    dayEvents.length > 0
                      ? "border-[#1E88E5] bg-sky-50/50"
                      : "border-slate-200 bg-white"
                  }`}
                >
                  <div className="font-bold text-slate-500 mb-1">{day}</div>
                  {dayEvents.map((ev) => (
                    <div
                      key={ev.id}
                      className="rounded-md bg-[#0F294A] text-white px-1.5 py-0.5 text-[10px] truncate mb-1"
                      title={`${ev.title} (${ev.start_time})`}
                    >
                      {ev.title}
                    </div>
                  ))}
                </div>
              );
            })}
          </div>
        </Card>
      ) : (
        <div className="space-y-4">
          {schedules.length === 0 ? (
            <Card className="p-10 text-center text-slate-500">
              Belum ada jadwal kegiatan tercatat.
            </Card>
          ) : (
            schedules.map((s) => {
              const myConf = confirmations[s.id];
              return (
                <Card
                  key={s.id}
                  className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="blue">{s.status}</Badge>
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-[#F97316]">
                        <Clock className="h-3.5 w-3.5" />
                        {formatDateIndo(s.event_date)} &bull; {s.start_time} –{" "}
                        {s.end_time}
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-[#0F294A]">
                      {s.title}
                    </h3>
                    <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5" />
                        {s.location}
                      </span>
                      {s.pic_name && <span>PIC: {s.pic_name}</span>}
                    </div>
                    {s.description && (
                      <p className="text-xs text-slate-600 pt-1">
                        {s.description}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleConfirm(s.id, "attending")}
                      className={`inline-flex items-center gap-1 rounded-xl px-3 py-2 text-xs font-bold cursor-pointer transition ${
                        myConf === "attending"
                          ? "bg-emerald-600 text-white"
                          : "border border-slate-200 text-slate-700 hover:bg-emerald-50"
                      }`}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>Hadir</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleConfirm(s.id, "absent")}
                      className={`inline-flex items-center gap-1 rounded-xl px-3 py-2 text-xs font-bold cursor-pointer transition ${
                        myConf === "absent"
                          ? "bg-slate-700 text-white"
                          : "border border-slate-200 text-slate-700 hover:bg-slate-100"
                      }`}
                    >
                      <XCircle className="h-3.5 w-3.5" />
                      <span>Berhalangan</span>
                    </button>
                    {isPengurus && (
                      <button
                        type="button"
                        onClick={() => handleDelete(s.id)}
                        className="rounded-xl border border-slate-200 p-2 text-red-600 hover:bg-red-50 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </Card>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
