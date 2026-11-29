"use client";

import React, { useState } from "react";
import { Edit3, Loader2, Plus, Trash2, X } from "lucide-react";
import type { Program, ProgramStatus } from "@/types/database";
import { adminCrud } from "@/lib/admin-api";
import { slugify } from "@/lib/utils";
import { Badge, Button, Card } from "@/components/ui/primitives";
import { MediaUploadField } from "@/components/admin/MediaUploadField";

export function ProgramManager({
  initialPrograms,
}: {
  initialPrograms: Program[];
}) {
  const [programs, setPrograms] = useState<Program[]>(initialPrograms);
  const [editing, setEditing] = useState<Partial<Program> | null>(null);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const openNew = () => {
    setEditing({
      name: "",
      slug: "",
      cover_image_url: "",
      short_description: "",
      description: "",
      objectives: "",
      beneficiaries: "",
      location: "Kabupaten Gresik",
      schedule: "",
      status: "active",
      is_featured: true,
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    setMsg(null);

    const name = (editing.name || "").trim();
    const payload = {
      name,
      slug: (editing.slug || slugify(name)).trim(),
      cover_image_url: editing.cover_image_url || null,
      short_description: (editing.short_description || "").trim(),
      description: (editing.description || "").trim(),
      objectives: (editing.objectives || "").trim(),
      beneficiaries: (editing.beneficiaries || "").trim(),
      location: (editing.location || "Kabupaten Gresik").trim(),
      schedule: (editing.schedule || "").trim(),
      status: (editing.status || "active") as ProgramStatus,
      is_featured: Boolean(editing.is_featured),
    };

    if (editing.id) {
      const { data, error } = await adminCrud<Program>({
        table: "programs",
        action: "update",
        id: editing.id,
        payload,
      });
      if (!error && data) {
        setPrograms((prev) => prev.map((p) => (p.id === data.id ? data : p)));
        setEditing(null);
        setMsg("Program berhasil diperbarui.");
      } else {
        setMsg(error || "Gagal menyimpan.");
      }
    } else {
      const { data, error } = await adminCrud<Program>({
        table: "programs",
        action: "insert",
        payload,
      });
      if (!error && data) {
        setPrograms((prev) => [data, ...prev]);
        setEditing(null);
        setMsg("Program baru berhasil ditambahkan.");
      } else {
        setMsg(error || "Gagal menyimpan.");
      }
    }
    setSaving(false);
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Hapus program ini?")) return;
    const { error } = await adminCrud({
      table: "programs",
      action: "delete",
      id,
    });
    if (!error) {
      setPrograms((prev) => prev.filter((p) => p.id !== id));
      setMsg("Program berhasil dihapus.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#0F294A]">
            Manajemen Program
          </h1>
          <p className="text-sm text-slate-500">
            Kelola program pendidikan, sosial, jadwal pelaksanaan, dan status
            keaktifan.
          </p>
        </div>
        <Button onClick={openNew} variant="accent">
          <Plus className="h-4 w-4" />
          <span>Tambah Program</span>
        </Button>
      </div>

      {msg && (
        <div className="rounded-xl bg-sky-50 border border-sky-200 px-4 py-3 text-sm font-medium text-[#0F294A]">
          {msg}
        </div>
      )}

      {editing && (
        <Card className="p-6 sm:p-8 border-[#1E88E5]/40 shadow-lg">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-extrabold text-[#0F294A]">
              {editing.id ? "Edit Program" : "Tambah Program Baru"}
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
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1.5">
                  Nama Program *
                </label>
                <input
                  type="text"
                  required
                  value={editing.name || ""}
                  onChange={(e) => {
                    const v = e.target.value;
                    setEditing({
                      ...editing,
                      name: v,
                      slug: editing.id ? editing.slug : slugify(v),
                    });
                  }}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1.5">
                  Slug URL *
                </label>
                <input
                  type="text"
                  required
                  value={editing.slug || ""}
                  onChange={(e) =>
                    setEditing({ ...editing, slug: slugify(e.target.value) })
                  }
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm font-mono outline-none"
                />
              </div>
            </div>

            <MediaUploadField
              label="Foto Sampul Program"
              value={editing.cover_image_url || ""}
              onChange={(url) =>
                setEditing({ ...editing, cover_image_url: url })
              }
              folder="programs"
            />

            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1.5">
                Deskripsi Singkat *
              </label>
              <input
                type="text"
                required
                value={editing.short_description || ""}
                onChange={(e) =>
                  setEditing({ ...editing, short_description: e.target.value })
                }
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1.5">
                Deskripsi Lengkap *
              </label>
              <textarea
                required
                rows={4}
                value={editing.description || ""}
                onChange={(e) =>
                  setEditing({ ...editing, description: e.target.value })
                }
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1.5">
                  Tujuan Program
                </label>
                <textarea
                  rows={2}
                  value={editing.objectives || ""}
                  onChange={(e) =>
                    setEditing({ ...editing, objectives: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1.5">
                  Sasaran Penerima Manfaat
                </label>
                <textarea
                  rows={2}
                  value={editing.beneficiaries || ""}
                  onChange={(e) =>
                    setEditing({ ...editing, beneficiaries: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1.5">
                  Lokasi Kegiatan
                </label>
                <input
                  type="text"
                  value={editing.location || ""}
                  onChange={(e) =>
                    setEditing({ ...editing, location: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1.5">
                  Jadwal Pelaksanaan
                </label>
                <input
                  type="text"
                  value={editing.schedule || ""}
                  onChange={(e) =>
                    setEditing({ ...editing, schedule: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1.5">
                  Status Program
                </label>
                <select
                  value={editing.status || "active"}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      status: e.target.value as ProgramStatus,
                    })
                  }
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none"
                >
                  <option value="active">Aktif Berjalan</option>
                  <option value="upcoming">Akan Datang</option>
                  <option value="completed">Selesai</option>
                  <option value="draft">Draft</option>
                </select>
              </div>
            </div>

            <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
              <input
                type="checkbox"
                checked={Boolean(editing.is_featured)}
                onChange={(e) =>
                  setEditing({ ...editing, is_featured: e.target.checked })
                }
              />
              <span>Tampilkan sebagai Program Unggulan di Beranda</span>
            </label>

            <div className="flex justify-end gap-3 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setEditing(null)}
              >
                Batal
              </Button>
              <Button type="submit" variant="primary" disabled={saving}>
                {saving ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Menyimpan...</span>
                  </>
                ) : (
                  <span>Simpan Program</span>
                )}
              </Button>
            </div>
          </form>
        </Card>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {programs.length === 0 ? (
          <Card className="col-span-full p-10 text-center text-slate-500">
            Belum ada program di database.
          </Card>
        ) : (
          programs.map((p) => (
            <Card key={p.id} className="p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <Badge variant={p.status === "active" ? "green" : "blue"}>
                    {p.status}
                  </Badge>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setEditing(p)}
                      className="rounded-lg border border-slate-200 p-1.5 text-[#1E88E5] hover:bg-sky-50 cursor-pointer"
                    >
                      <Edit3 className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(p.id)}
                      className="rounded-lg border border-slate-200 p-1.5 text-red-600 hover:bg-red-50 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
                <h3 className="font-bold text-[#0F294A]">{p.name}</h3>
                <p className="text-xs text-slate-500 mt-1 line-clamp-2">
                  {p.short_description}
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-100 text-xs text-slate-500">
                Lokasi: {p.location}
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
