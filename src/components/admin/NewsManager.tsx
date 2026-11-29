"use client";

import React, { useState } from "react";
import { Edit3, Plus, Trash2, X, Loader2, ExternalLink } from "lucide-react";
import type { NewsCategory, NewsItem, NewsStatus } from "@/types/database";
import { adminCrud } from "@/lib/admin-api";
import { slugify, formatDateIndo } from "@/lib/utils";
import { Button, Badge, Card } from "@/components/ui/primitives";
import { RichTextEditor } from "@/components/admin/RichTextEditor";
import { MediaUploadField } from "@/components/admin/MediaUploadField";

export function NewsManager({
  initialNews,
  categories,
}: {
  initialNews: NewsItem[];
  categories: NewsCategory[];
}) {
  const [items, setItems] = useState<NewsItem[]>(initialNews);
  const [editing, setEditing] = useState<Partial<NewsItem> | null>(null);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const openNew = () => {
    setEditing({
      title: "",
      slug: "",
      summary: "",
      content: "<p>Tulis isi berita di sini...</p>",
      thumbnail_url: "",
      author_name: "Tim Redaksi Gresik Mengajar",
      category_id: categories[0]?.id || null,
      status: "draft",
      published_at: new Date().toISOString().slice(0, 16),
      seo_title: "",
      meta_description: "",
    });
  };

  const openEdit = (item: NewsItem) => {
    setEditing({
      ...item,
      published_at: item.published_at
        ? new Date(item.published_at).toISOString().slice(0, 16)
        : new Date().toISOString().slice(0, 16),
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    setFeedback(null);

    const title = (editing.title || "").trim();
    const slug = (editing.slug || slugify(title)).trim();
    const payload = {
      title,
      slug,
      summary: (editing.summary || "").trim(),
      content: editing.content || "",
      thumbnail_url: editing.thumbnail_url || null,
      author_name: (editing.author_name || "Tim Redaksi").trim(),
      category_id: editing.category_id || null,
      status: (editing.status || "draft") as NewsStatus,
      published_at: editing.published_at
        ? new Date(editing.published_at).toISOString()
        : new Date().toISOString(),
      seo_title: editing.seo_title || title,
      meta_description: editing.meta_description || editing.summary || "",
    };

    if (editing.id) {
      const { data, error } = await adminCrud<NewsItem>({
        table: "news",
        action: "update",
        id: editing.id,
        payload,
      });
      if (error) {
        setFeedback({ type: "error", text: error });
      } else if (data) {
        const cat = categories.find((c) => c.id === data.category_id) || null;
        setItems((prev) =>
          prev.map((p) => (p.id === data.id ? { ...data, category: cat } : p))
        );
        setFeedback({ type: "success", text: "Berita berhasil diperbarui." });
        setEditing(null);
      }
    } else {
      const { data, error } = await adminCrud<NewsItem>({
        table: "news",
        action: "insert",
        payload,
      });
      if (error) {
        setFeedback({ type: "error", text: error });
      } else if (data) {
        const cat = categories.find((c) => c.id === data.category_id) || null;
        setItems((prev) => [{ ...data, category: cat }, ...prev]);
        setFeedback({ type: "success", text: "Berita baru berhasil disimpan." });
        setEditing(null);
      }
    }
    setSaving(false);
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Hapus berita ini secara permanen?")) return;
    const { error } = await adminCrud({ table: "news", action: "delete", id });
    if (error) {
      setFeedback({ type: "error", text: error });
    } else {
      setItems((prev) => prev.filter((i) => i.id !== id));
      setFeedback({ type: "success", text: "Berita berhasil dihapus." });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#0F294A]">
            Manajemen Berita & Artikel
          </h1>
          <p className="text-sm text-slate-500">
            Tulis berita dengan editor visual, atur kategori, jadwal terbit,
            dan optimasi SEO.
          </p>
        </div>
        <Button onClick={openNew} variant="accent">
          <Plus className="h-4 w-4" />
          <span>Tulis Berita Baru</span>
        </Button>
      </div>

      {feedback && (
        <div
          className={`rounded-xl p-4 text-sm font-medium ${
            feedback.type === "success"
              ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
              : "bg-red-50 text-red-800 border border-red-200"
          }`}
        >
          {feedback.text}
        </div>
      )}

      {editing && (
        <Card className="p-6 sm:p-8 border-[#1E88E5]/40 shadow-lg">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-extrabold text-[#0F294A]">
              {editing.id ? "Edit Berita" : "Tulis Berita Baru"}
            </h2>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <form onSubmit={handleSave} className="space-y-5">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1.5">
                  Judul Berita *
                </label>
                <input
                  type="text"
                  required
                  value={editing.title || ""}
                  onChange={(e) => {
                    const t = e.target.value;
                    setEditing({
                      ...editing,
                      title: t,
                      slug: editing.id ? editing.slug : slugify(t),
                    });
                  }}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#1E88E5]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1.5">
                  URL Slug Otomatis *
                </label>
                <input
                  type="text"
                  required
                  value={editing.slug || ""}
                  onChange={(e) =>
                    setEditing({ ...editing, slug: slugify(e.target.value) })
                  }
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-mono outline-none focus:border-[#1E88E5]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1.5">
                  Kategori
                </label>
                <select
                  value={editing.category_id || ""}
                  onChange={(e) =>
                    setEditing({ ...editing, category_id: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1.5">
                  Penulis *
                </label>
                <input
                  type="text"
                  required
                  value={editing.author_name || ""}
                  onChange={(e) =>
                    setEditing({ ...editing, author_name: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1.5">
                  Status Publikasi
                </label>
                <select
                  value={editing.status || "draft"}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      status: e.target.value as NewsStatus,
                    })
                  }
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none"
                >
                  <option value="draft">Draft (Simpan Sementara)</option>
                  <option value="published">Publikasikan Sekarang</option>
                  <option value="scheduled">Jadwalkan Publikasi</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1.5">
                  Tanggal Publikasi
                </label>
                <input
                  type="datetime-local"
                  value={editing.published_at || ""}
                  onChange={(e) =>
                    setEditing({ ...editing, published_at: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none"
                />
              </div>
            </div>

            <MediaUploadField
              label="Foto Thumbnail Berita"
              value={editing.thumbnail_url || ""}
              onChange={(url) => setEditing({ ...editing, thumbnail_url: url })}
              folder="news"
            />

            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1.5">
                Ringkasan Berita *
              </label>
              <textarea
                required
                rows={2}
                value={editing.summary || ""}
                onChange={(e) =>
                  setEditing({ ...editing, summary: e.target.value })
                }
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#1E88E5]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1.5">
                Konten Artikel (Editor Visual)
              </label>
              <RichTextEditor
                value={editing.content || ""}
                onChange={(html) => setEditing({ ...editing, content: html })}
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 rounded-2xl bg-slate-50 p-4 border border-slate-200">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1.5">
                  SEO Title
                </label>
                <input
                  type="text"
                  value={editing.seo_title || ""}
                  onChange={(e) =>
                    setEditing({ ...editing, seo_title: e.target.value })
                  }
                  placeholder="Otomatis mengikuti judul jika kosong"
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1.5">
                  SEO Meta Description
                </label>
                <input
                  type="text"
                  value={editing.meta_description || ""}
                  onChange={(e) =>
                    setEditing({ ...editing, meta_description: e.target.value })
                  }
                  placeholder="Deskripsi singkat untuk mesin pencari"
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none"
                />
              </div>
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
                {saving ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Menyimpan...</span>
                  </>
                ) : (
                  <span>Simpan Berita</span>
                )}
              </Button>
            </div>
          </form>
        </Card>
      )}

      {/* Tabel Daftar Berita */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs font-bold uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3.5">Judul Berita</th>
                <th className="px-5 py-3.5">Kategori</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5">Tanggal</th>
                <th className="px-5 py-3.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {items.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-5 py-10 text-center text-slate-500"
                  >
                    Belum ada berita di database. Klik &ldquo;Tulis Berita
                    Baru&rdquo; untuk memulai.
                  </td>
                </tr>
              ) : (
                items.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/60">
                    <td className="px-5 py-4">
                      <div className="font-bold text-[#0F294A] line-clamp-1">
                        {item.title}
                      </div>
                      <div className="text-xs text-slate-400">
                        {item.author_name}
                      </div>
                    </td>
                    <td className="px-5 py-4 text-xs font-medium text-slate-600">
                      {item.category?.name || "-"}
                    </td>
                    <td className="px-5 py-4">
                      <Badge
                        variant={
                          item.status === "published"
                            ? "green"
                            : item.status === "scheduled"
                            ? "blue"
                            : "default"
                        }
                      >
                        {item.status}
                      </Badge>
                    </td>
                    <td className="px-5 py-4 text-xs text-slate-500">
                      {formatDateIndo(item.published_at || item.created_at)}
                    </td>
                    <td className="px-5 py-4 text-right space-x-2 whitespace-nowrap">
                      <a
                        href={`/berita/${item.slug}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100"
                        title="Lihat"
                      >
                        <ExternalLink className="h-4 w-4" />
                      </a>
                      <button
                        type="button"
                        onClick={() => openEdit(item)}
                        className="inline-flex items-center justify-center rounded-lg border border-slate-200 p-2 text-[#1E88E5] hover:bg-sky-50 cursor-pointer"
                        title="Edit"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(item.id)}
                        className="inline-flex items-center justify-center rounded-lg border border-slate-200 p-2 text-red-600 hover:bg-red-50 cursor-pointer"
                        title="Hapus"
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
