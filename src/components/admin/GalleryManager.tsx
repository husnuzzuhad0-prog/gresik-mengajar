"use client";

import React, { useState } from "react";
import { Loader2, Plus, Trash2, Upload } from "lucide-react";
import type { GalleryAlbum, GalleryItem } from "@/types/database";
import { adminCrud } from "@/lib/admin-api";
import { slugify } from "@/lib/utils";
import { Badge, Button, Card } from "@/components/ui/primitives";

export function GalleryManager({
  initialAlbums,
  initialItems,
}: {
  initialAlbums: GalleryAlbum[];
  initialItems: GalleryItem[];
}) {
  const [albums, setAlbums] = useState<GalleryAlbum[]>(initialAlbums);
  const [items, setItems] = useState<GalleryItem[]>(initialItems);
  const [uploading, setUploading] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  // Album form
  const [albumForm, setAlbumForm] = useState({
    title: "",
    category: "Kegiatan Mengajar",
    year: new Date().getFullYear(),
    description: "",
  });

  // Upload batch form
  const [uploadMeta, setUploadMeta] = useState({
    album_id: initialAlbums[0]?.id || "",
    media_type: "photo" as "photo" | "video",
    caption: "",
    location: "Kabupaten Gresik",
    event_date: new Date().toISOString().slice(0, 10),
    category: "Kegiatan Mengajar",
    year: new Date().getFullYear(),
  });

  const handleCreateAlbum = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!albumForm.title.trim()) return;
    const { data, error } = await adminCrud<GalleryAlbum>({
      table: "gallery_albums",
      action: "insert",
      payload: {
        title: albumForm.title.trim(),
        slug: slugify(albumForm.title.trim()) + "-" + Date.now().toString().slice(-4),
        category: albumForm.category,
        year: Number(albumForm.year),
        description: albumForm.description,
      },
    });
    if (!error && data) {
      setAlbums((prev) => [data, ...prev]);
      setUploadMeta((u) => ({ ...u, album_id: data.id }));
      setAlbumForm({
        title: "",
        category: "Kegiatan Mengajar",
        year: new Date().getFullYear(),
        description: "",
      });
      setMsg("Album dokumentasi berhasil dibuat.");
    } else if (error) {
      setMsg(error);
    }
  };

  const handleMultiUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploading(true);
    setMsg(null);
    const payloads: Array<Record<string, unknown>> = [];

    try {
      for (const file of Array.from(files)) {
        const fd = new FormData();
        fd.append("file", file);
        fd.append("folder", "gallery");
        const res = await fetch("/api/admin/upload", {
          method: "POST",
          body: fd,
        });
        const json = await res.json();
        if (res.ok && json.url) {
          payloads.push({
            album_id: uploadMeta.album_id || null,
            media_type: file.type.startsWith("video") ? "video" : "photo",
            media_url: json.url,
            caption: uploadMeta.caption || file.name.replace(/\.[^.]+$/, ""),
            event_date: uploadMeta.event_date || null,
            location: uploadMeta.location || "Kabupaten Gresik",
            category: uploadMeta.category,
            year: Number(uploadMeta.year),
          });
        }
      }

      if (payloads.length > 0) {
        const { data, error } = await adminCrud<GalleryItem[]>({
          table: "galleries",
          action: "insert_many",
          payload: payloads,
        });
        if (!error && data) {
          setItems((prev) => [...data, ...prev]);
          setMsg(`${data.length} file dokumentasi berhasil diunggah.`);
        } else if (error) {
          setMsg(error);
        }
      }
    } catch {
      setMsg("Gagal mengunggah dokumentasi.");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const handleDeleteItem = async (id: string) => {
    if (!window.confirm("Hapus item dokumentasi ini?")) return;
    const { error } = await adminCrud({ table: "galleries", action: "delete", id });
    if (!error) {
      setItems((prev) => prev.filter((i) => i.id !== id));
    }
  };

  const handleUpdateCaption = async (id: string, caption: string) => {
    const { error } = await adminCrud({
      table: "galleries",
      action: "update",
      id,
      payload: { caption },
    });
    if (!error) {
      setMsg("Keterangan foto diperbarui.");
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-[#0F294A]">
          Manajemen Dokumentasi & Galeri
        </h1>
        <p className="text-sm text-slate-500">
          Buat album kegiatan dan unggah banyak foto atau video sekaligus.
        </p>
      </div>

      {msg && (
        <div className="rounded-xl bg-sky-50 border border-sky-200 px-4 py-3 text-sm font-medium text-[#0F294A]">
          {msg}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Buat Album */}
        <Card className="p-6">
          <h2 className="text-base font-bold text-[#0F294A] mb-4">
            1. Buat Album Baru
          </h2>
          <form onSubmit={handleCreateAlbum} className="space-y-3">
            <input
              type="text"
              required
              placeholder="Nama Album (misal: Kelas Inspirasi 2026)"
              value={albumForm.title}
              onChange={(e) =>
                setAlbumForm({ ...albumForm, title: e.target.value })
              }
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none"
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                placeholder="Kategori"
                value={albumForm.category}
                onChange={(e) =>
                  setAlbumForm({ ...albumForm, category: e.target.value })
                }
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none"
              />
              <input
                type="number"
                value={albumForm.year}
                onChange={(e) =>
                  setAlbumForm({ ...albumForm, year: Number(e.target.value) })
                }
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none"
              />
            </div>
            <Button type="submit" variant="primary" size="sm">
              <Plus className="h-4 w-4" />
              <span>Simpan Album</span>
            </Button>
          </form>
        </Card>

        {/* Multi-upload */}
        <Card className="p-6">
          <h2 className="text-base font-bold text-[#0F294A] mb-4">
            2. Unggah Banyak Foto / Video Sekaligus
          </h2>
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <select
                value={uploadMeta.album_id}
                onChange={(e) =>
                  setUploadMeta({ ...uploadMeta, album_id: e.target.value })
                }
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none"
              >
                <option value="">Tanpa Album</option>
                {albums.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.title}
                  </option>
                ))}
              </select>
              <input
                type="text"
                placeholder="Kategori"
                value={uploadMeta.category}
                onChange={(e) =>
                  setUploadMeta({ ...uploadMeta, category: e.target.value })
                }
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <input
                type="date"
                value={uploadMeta.event_date}
                onChange={(e) =>
                  setUploadMeta({ ...uploadMeta, event_date: e.target.value })
                }
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none"
              />
              <input
                type="text"
                placeholder="Lokasi"
                value={uploadMeta.location}
                onChange={(e) =>
                  setUploadMeta({ ...uploadMeta, location: e.target.value })
                }
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none"
              />
            </div>
            <input
              type="text"
              placeholder="Keterangan default (opsional)"
              value={uploadMeta.caption}
              onChange={(e) =>
                setUploadMeta({ ...uploadMeta, caption: e.target.value })
              }
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none"
            />
            <label className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-[#1E88E5]/50 bg-sky-50/50 py-3.5 text-sm font-bold text-[#1E88E5] hover:bg-sky-50 cursor-pointer transition">
              {uploading ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <Upload className="h-5 w-5" />
              )}
              <span>
                {uploading
                  ? "Mengunggah file..."
                  : "Pilih Beberapa Foto / Video"}
              </span>
              <input
                type="file"
                multiple
                accept="image/*,video/*"
                onChange={handleMultiUpload}
                className="hidden"
              />
            </label>
          </div>
        </Card>
      </div>

      {/* Daftar Galeri */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((item) => (
          <Card key={item.id} className="overflow-hidden flex flex-col">
            <div className="aspect-[4/3] bg-slate-100 relative">
              <img
                src={item.media_url}
                alt={item.caption}
                className="h-full w-full object-cover"
              />
              <Badge
                variant="blue"
                className="absolute top-2 left-2 bg-white/90 text-[10px]"
              >
                {item.year}
              </Badge>
              <button
                type="button"
                onClick={() => handleDeleteItem(item.id)}
                className="absolute top-2 right-2 rounded-lg bg-red-600 p-1.5 text-white hover:bg-red-700 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
            <div className="p-3">
              <input
                type="text"
                defaultValue={item.caption}
                onBlur={(e) => {
                  if (e.target.value !== item.caption) {
                    handleUpdateCaption(item.id, e.target.value);
                  }
                }}
                className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs outline-none focus:border-[#1E88E5]"
              />
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
