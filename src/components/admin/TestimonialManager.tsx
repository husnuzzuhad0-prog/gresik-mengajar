"use client";

import React, { useState } from "react";
import { Edit3, Loader2, Plus, Star, Trash2, X } from "lucide-react";
import type { Testimonial } from "@/types/database";
import { adminCrud } from "@/lib/admin-api";
import { Badge, Button, Card } from "@/components/ui/primitives";
import { MediaUploadField } from "@/components/admin/MediaUploadField";

export function TestimonialManager({
  initialTestimonials,
}: {
  initialTestimonials: Testimonial[];
}) {
  const [items, setItems] = useState<Testimonial[]>(initialTestimonials);
  const [editing, setEditing] = useState<Partial<Testimonial> | null>(null);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const openNew = () => {
    setEditing({
      name: "",
      role: "Relawan Pengajar",
      quote: "",
      photo_url: "",
      rating: 5,
      display_order: items.length + 1,
      is_active: true,
      is_demo: false,
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    setMsg(null);

    const payload = {
      name: (editing.name || "").trim(),
      role: (editing.role || "").trim(),
      quote: (editing.quote || "").trim(),
      photo_url: editing.photo_url || null,
      rating: Number(editing.rating || 5),
      display_order: Number(editing.display_order || 0),
      is_active: editing.is_active ?? true,
      is_demo: Boolean(editing.is_demo),
    };

    if (editing.id) {
      const { data, error } = await adminCrud<Testimonial>({
        table: "testimonials",
        action: "update",
        id: editing.id,
        payload,
      });
      if (!error && data) {
        setItems((prev) => prev.map((t) => (t.id === data.id ? data : t)));
        setEditing(null);
        setMsg("Testimoni berhasil diperbarui.");
      } else {
        setMsg(error || "Gagal menyimpan testimoni.");
      }
    } else {
      const { data, error } = await adminCrud<Testimonial>({
        table: "testimonials",
        action: "insert",
        payload,
      });
      if (!error && data) {
        setItems((prev) => [...prev, data]);
        setEditing(null);
        setMsg("Testimoni baru berhasil ditambahkan.");
      } else {
        setMsg(error || "Gagal menyimpan testimoni.");
      }
    }
    setSaving(false);
  };

  const toggleActive = async (item: Testimonial) => {
    const { data, error } = await adminCrud<Testimonial>({
      table: "testimonials",
      action: "update",
      id: item.id,
      payload: { is_active: !item.is_active },
    });
    if (!error && data) {
      setItems((prev) => prev.map((t) => (t.id === data.id ? data : t)));
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Hapus testimoni ini?")) return;
    const { error } = await adminCrud({
      table: "testimonials",
      action: "delete",
      id,
    });
    if (!error) {
      setItems((prev) => prev.filter((t) => t.id !== id));
      setMsg("Testimoni berhasil dihapus.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#0F294A]">
            Manajemen Testimoni & Suara Relawan
          </h1>
          <p className="text-sm text-slate-500">
            Kelola kutipan suara relawan dan mitra yang tampil pada slider
            interaktif di halaman Beranda.
          </p>
        </div>
        <Button onClick={openNew} variant="accent">
          <Plus className="h-4 w-4" />
          <span>Tambah Testimoni</span>
        </Button>
      </div>

      {msg && (
        <div className="rounded-xl bg-sky-50 border border-sky-200 px-4 py-3 text-sm font-medium text-[#0F294A]">
          {msg}
        </div>
      )}

      {editing && (
        <Card className="p-6 sm:p-8 border-[#1E88E5]/40 shadow-lg">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-lg font-extrabold text-[#0F294A]">
              {editing.id ? "Edit Testimoni" : "Tambah Testimoni Baru"}
            </h2>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                  Nama Pemberi Testimoni *
                </label>
                <input
                  type="text"
                  required
                  value={editing.name || ""}
                  onChange={(e) =>
                    setEditing({ ...editing, name: e.target.value })
                  }
                  placeholder="Contoh: Rina Putri"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                  Peran / Instansi *
                </label>
                <input
                  type="text"
                  required
                  value={editing.role || ""}
                  onChange={(e) =>
                    setEditing({ ...editing, role: e.target.value })
                  }
                  placeholder="Contoh: Relawan Pengajar / Kepala Sekolah"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                Kutipan Testimoni *
              </label>
              <textarea
                required
                rows={3}
                value={editing.quote || ""}
                onChange={(e) =>
                  setEditing({ ...editing, quote: e.target.value })
                }
                placeholder="Tuliskan pengalaman atau kesan selama bergabung / bermitra..."
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none"
              />
            </div>

            <MediaUploadField
              label="Foto Profil (Opsional)"
              value={editing.photo_url || ""}
              onChange={(url) => setEditing({ ...editing, photo_url: url })}
              folder="testimonials"
            />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                  Rating Bintang (1–5)
                </label>
                <select
                  value={editing.rating || 5}
                  onChange={(e) =>
                    setEditing({ ...editing, rating: Number(e.target.value) })
                  }
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none"
                >
                  {[5, 4, 3, 2, 1].map((r) => (
                    <option key={r} value={r}>
                      {r} Bintang
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                  Urutan Tampil
                </label>
                <input
                  type="number"
                  value={editing.display_order ?? 0}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      display_order: Number(e.target.value),
                    })
                  }
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-6 pt-1">
              <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                <input
                  type="checkbox"
                  checked={editing.is_active ?? true}
                  onChange={(e) =>
                    setEditing({ ...editing, is_active: e.target.checked })
                  }
                />
                <span>Aktif (Tampilkan di Beranda)</span>
              </label>
              <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                <input
                  type="checkbox"
                  checked={Boolean(editing.is_demo)}
                  onChange={(e) =>
                    setEditing({ ...editing, is_demo: e.target.checked })
                  }
                />
                <span>Tandai sebagai Data Demo</span>
              </label>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setEditing(null)}
              >
                Batal
              </Button>
              <Button type="submit" variant="primary" disabled={saving}>
                {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>Simpan Testimoni</span>
              </Button>
            </div>
          </form>
        </Card>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {items.length === 0 ? (
          <Card className="col-span-full p-10 text-center text-slate-500">
            Belum ada testimoni di database. Klik &ldquo;Tambah Testimoni&rdquo;
            untuk mulai menambahkan suara relawan dan mitra.
          </Card>
        ) : (
          items.map((item) => (
            <Card key={item.id} className="p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div className="flex items-center gap-2">
                    <Badge variant={item.is_active ? "green" : "default"}>
                      {item.is_active ? "Aktif" : "Nonaktif"}
                    </Badge>
                    {item.is_demo && <Badge variant="demo">DEMO</Badge>}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => toggleActive(item)}
                      className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                    >
                      {item.is_active ? "Sembunyikan" : "Tampilkan"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditing(item)}
                      className="rounded-lg border border-slate-200 p-1.5 text-[#1E88E5] hover:bg-sky-50 cursor-pointer"
                    >
                      <Edit3 className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(item.id)}
                      className="rounded-lg border border-slate-200 p-1.5 text-red-600 hover:bg-red-50 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-1 mb-2">
                  {Array.from({ length: item.rating || 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className="h-3.5 w-3.5 fill-[#F97316] text-[#F97316]"
                    />
                  ))}
                </div>
                <p className="text-sm text-slate-700 italic">
                  &ldquo;{item.quote}&rdquo;
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <div>
                  <span className="font-bold text-[#0F294A]">{item.name}</span>
                  <span className="text-slate-400"> &bull; {item.role}</span>
                </div>
                <span className="text-slate-400">Urutan #{item.display_order}</span>
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
