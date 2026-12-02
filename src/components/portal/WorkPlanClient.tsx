"use client";

import React, { useState } from "react";
import { ClipboardList, MessageSquare, Plus, Send } from "lucide-react";
import type {
  Division,
  DomsRole,
  WorkPlan,
  WorkPlanConfirmation,
} from "@/types/database";
import { Badge, Button, Card } from "@/components/ui/primitives";

export function WorkPlanClient({
  initialPlans,
  divisions,
  activeRole,
  myConfirmations = {},
}: {
  initialPlans: WorkPlan[];
  divisions: Division[];
  activeRole: DomsRole;
  myConfirmations?: Record<string, WorkPlanConfirmation>;
}) {
  const canCreate =
    activeRole === "pengurus" ||
    activeRole === "super_admin" ||
    activeRole === "kontributor";
  const isPengurus = activeRole === "pengurus" || activeRole === "super_admin";

  const [plans, setPlans] = useState<WorkPlan[]>(initialPlans);
  const [confirmations, setConfirmations] =
    useState<Record<string, WorkPlanConfirmation>>(myConfirmations);
  const [rsvpState, setRsvpState] = useState<
    Record<
      string,
      { can_participate: boolean; commitment_statement: boolean; notes: string }
    >
  >({});
  const [showAdd, setShowAdd] = useState(false);
  const [commentText, setCommentText] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState<string | null>(null);

  const [form, setForm] = useState({
    title: "",
    background: "",
    objectives: "",
    target_audience: "",
    success_indicators: "",
    schedule_text: "",
    pic_name: "",
    division_id: divisions[0]?.id || "",
    resource_needs: "",
    beneficiary_target: "",
    progress_percent: 0,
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
          progress_percent: Number(form.progress_percent || 0),
        },
      }),
    });
    const json = await res.json();
    if (res.ok && json.data) {
      setPlans((prev) => [json.data, ...prev]);
      setShowAdd(false);
      setMsg(
        isPengurus
          ? "Rencana kerja berhasil dibuat."
          : "Usulan rencana kerja berhasil dikirim untuk persetujuan Pengurus."
      );
    }
  };

  const handleUpdateProgress = async (
    id: string,
    progress_percent: number,
    status: WorkPlan["status"]
  ) => {
    const res = await fetch("/api/portal/actions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "update_work_plan",
        payload: { id, progress_percent, status },
      }),
    });
    const json = await res.json();
    if (res.ok && json.data) {
      setPlans((prev) => prev.map((p) => (p.id === id ? json.data : p)));
    }
  };

  const handleComment = async (workPlanId: string) => {
    const text = (commentText[workPlanId] || "").trim();
    if (!text) return;
    const res = await fetch("/api/portal/actions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "comment_work_plan",
        payload: { work_plan_id: workPlanId, comment: text },
      }),
    });
    if (res.ok) {
      setCommentText((prev) => ({ ...prev, [workPlanId]: "" }));
      setMsg("Masukan Anda telah dikirim pada rencana kerja.");
    }
  };

  const handleConfirmWorkPlan = async (workPlanId: string) => {
    const state = rsvpState[workPlanId] || {
      can_participate: true,
      commitment_statement: false,
      notes: "",
    };
    const res = await fetch("/api/portal/actions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "confirm_work_plan",
        payload: { work_plan_id: workPlanId, ...state },
      }),
    });
    const json = await res.json();
    if (!res.ok) {
      setMsg(json.error || "Gagal menyimpan konfirmasi.");
      return;
    }
    if (json.data) {
      setConfirmations((prev) => ({ ...prev, [workPlanId]: json.data }));
      setMsg("Konfirmasi & pernyataan komitmen Anda berhasil disimpan.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#0F294A]">
            RENCANA KERJA GRESIK MENGAJAR
          </h1>
          <p className="text-sm text-slate-500">
            Pusat dokumentasi, indikator keberhasilan, dan monitoring progres
            rencana kerja organisasi.
          </p>
        </div>
        {canCreate && (
          <Button variant="accent" onClick={() => setShowAdd(!showAdd)}>
            <Plus className="h-4 w-4" />
            <span>
              {isPengurus ? "Buat Rencana Kerja" : "Usulkan Rencana Kerja"}
            </span>
          </Button>
        )}
      </div>

      {msg && (
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm font-medium text-emerald-800">
          {msg}
        </div>
      )}

      {showAdd && canCreate && (
        <Card className="p-6 border-[#1E88E5]/40">
          <form onSubmit={handleCreate} className="space-y-4">
            <h2 className="font-bold text-[#0F294A]">
              {isPengurus ? "Tambah Rencana Kerja" : "Usulan Rencana Kerja Baru"}
            </h2>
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
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <textarea
                rows={2}
                placeholder="Latar Belakang"
                value={form.background}
                onChange={(e) =>
                  setForm({ ...form, background: e.target.value })
                }
                className="rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
              />
              <textarea
                rows={2}
                placeholder="Tujuan & Target Sasaran"
                value={form.objectives}
                onChange={(e) =>
                  setForm({ ...form, objectives: e.target.value })
                }
                className="rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
              />
            </div>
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
              Simpan Rencana Kerja
            </Button>
          </form>
        </Card>
      )}

      <div className="space-y-4">
        {plans.length === 0 ? (
          <Card className="p-10 text-center text-slate-500">
            <ClipboardList className="h-10 w-10 text-slate-300 mx-auto mb-2" />
            <p>Belum ada rencana kerja yang dipublikasikan.</p>
          </Card>
        ) : (
          plans.map((plan) => (
            <Card key={plan.id} className="p-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 mb-1.5">
                    <Badge
                      variant={
                        plan.status === "completed"
                          ? "green"
                          : plan.status === "pending_approval"
                          ? "orange"
                          : "blue"
                      }
                    >
                      {plan.status}
                    </Badge>
                    {plan.schedule_text && (
                      <span className="text-xs text-slate-500">
                        Jadwal: {plan.schedule_text}
                      </span>
                    )}
                  </div>
                  <h2 className="text-lg font-extrabold text-[#0F294A]">
                    {plan.title}
                  </h2>
                  {plan.objectives && (
                    <p className="text-sm text-slate-600 mt-1">
                      {plan.objectives}
                    </p>
                  )}
                  {plan.success_indicators && (
                    <p className="text-xs text-slate-500 mt-1">
                      <strong>Indikator:</strong> {plan.success_indicators}
                    </p>
                  )}
                </div>

                {isPengurus && (
                  <div className="flex items-center gap-2 shrink-0">
                    <select
                      value={plan.status}
                      onChange={(e) =>
                        handleUpdateProgress(
                          plan.id,
                          plan.progress_percent,
                          e.target.value as WorkPlan["status"]
                        )
                      }
                      className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold"
                    >
                      <option value="draft">Draft</option>
                      <option value="pending_approval">
                        Menunggu Persetujuan
                      </option>
                      <option value="approved">Disetujui</option>
                      <option value="ready">Siap Dilaksanakan</option>
                      <option value="in_progress">Sedang Berjalan</option>
                      <option value="completed">Selesai</option>
                      <option value="postponed">Ditunda</option>
                    </select>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      defaultValue={plan.progress_percent}
                      onBlur={(e) =>
                        handleUpdateProgress(
                          plan.id,
                          Math.min(100, Math.max(0, Number(e.target.value))),
                          plan.status
                        )
                      }
                      className="w-16 rounded-lg border border-slate-200 px-2 py-1.5 text-xs font-bold text-center"
                      title="Progres (%)"
                    />
                  </div>
                )}
              </div>

              {/* Progress Bar */}
              <div>
                <div className="flex justify-between text-xs font-bold text-slate-600 mb-1">
                  <span>Progres Pelaksanaan</span>
                  <span>{plan.progress_percent}%</span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-[#1E88E5] to-emerald-500 transition-all"
                    style={{ width: `${plan.progress_percent}%` }}
                  />
                </div>
              </div>

              {/* Pilihan Keikutsertaan & Pernyataan Komitmen Relawan */}
              {(() => {
                const existing = confirmations[plan.id];
                const state = rsvpState[plan.id] || {
                  can_participate: existing ? existing.can_participate : true,
                  commitment_statement: existing
                    ? existing.commitment_statement
                    : false,
                  notes: existing ? existing.notes : "",
                };
                return (
                  <div className="rounded-2xl bg-sky-50/70 border border-sky-200 p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-extrabold uppercase text-[#0F294A]">
                        Konfirmasi Kesiapan &amp; Komitmen Relawan
                      </span>
                      {existing && (
                        <Badge
                          variant={
                            existing.confirmed_by_pengurus ? "green" : "orange"
                          }
                        >
                          {existing.confirmed_by_pengurus
                            ? "Terkonfirmasi oleh Pengurus"
                            : "Menunggu Konfirmasi Pengurus"}
                        </Badge>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setRsvpState((prev) => ({
                            ...prev,
                            [plan.id]: { ...state, can_participate: true },
                          }))
                        }
                        className={`rounded-xl px-3.5 py-2 text-xs font-bold cursor-pointer transition ${
                          state.can_participate
                            ? "bg-emerald-600 text-white"
                            : "bg-white border border-slate-200 text-slate-700"
                        }`}
                      >
                        ✓ Bisa Mengikuti
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setRsvpState((prev) => ({
                            ...prev,
                            [plan.id]: {
                              ...state,
                              can_participate: false,
                              commitment_statement: false,
                            },
                          }))
                        }
                        className={`rounded-xl px-3.5 py-2 text-xs font-bold cursor-pointer transition ${
                          !state.can_participate
                            ? "bg-slate-700 text-white"
                            : "bg-white border border-slate-200 text-slate-700"
                        }`}
                      >
                        ✕ Tidak Bisa Mengikuti
                      </button>
                    </div>

                    {state.can_participate && (
                      <label className="flex items-start gap-2 text-xs text-[#0F294A] font-medium cursor-pointer">
                        <input
                          type="checkbox"
                          checked={state.commitment_statement}
                          onChange={(e) =>
                            setRsvpState((prev) => ({
                              ...prev,
                              [plan.id]: {
                                ...state,
                                commitment_statement: e.target.checked,
                              },
                            }))
                          }
                          className="mt-0.5"
                        />
                        <span>
                          <strong>Pernyataan Siap &amp; Komitmen:</strong> Saya
                          menyatakan siap, bersedia hadir, dan berkomitmen penuh
                          melaksanakan rencana kerja ini sesuai arahan pengurus.
                        </span>
                      </label>
                    )}

                    <div className="flex flex-col sm:flex-row gap-2">
                      <input
                        type="text"
                        placeholder="Catatan tambahan (opsional)..."
                        value={state.notes}
                        onChange={(e) =>
                          setRsvpState((prev) => ({
                            ...prev,
                            [plan.id]: { ...state, notes: e.target.value },
                          }))
                        }
                        className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs outline-none"
                      />
                      <Button
                        type="button"
                        size="sm"
                        variant="primary"
                        onClick={() => handleConfirmWorkPlan(plan.id)}
                      >
                        Konfirmasi
                      </Button>
                    </div>
                  </div>
                );
              })()}

              {plan.allow_comments && (
                <div className="flex gap-2 pt-2 border-t border-slate-100">
                  <input
                    type="text"
                    value={commentText[plan.id] || ""}
                    onChange={(e) =>
                      setCommentText((prev) => ({
                        ...prev,
                        [plan.id]: e.target.value,
                      }))
                    }
                    placeholder="Berikan masukan atau catatan untuk rencana kerja ini..."
                    className="flex-1 rounded-xl border border-slate-200 px-3.5 py-2 text-xs outline-none"
                  />
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => handleComment(plan.id)}
                  >
                    <MessageSquare className="h-3.5 w-3.5" />
                    <Send className="h-3.5 w-3.5" />
                  </Button>
                </div>
              )}
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
