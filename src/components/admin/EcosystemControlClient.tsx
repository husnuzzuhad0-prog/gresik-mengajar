"use client";

import React, { useState } from "react";
import {
  Building2,
  Megaphone,
  MessageSquare,
  Plus,
  ShieldAlert,
  Tag,
  Trash2,
} from "lucide-react";
import type {
  AnnouncementItem,
  ChatGroup,
  Division,
  NewsCategory,
} from "@/types/database";
import { adminCrud } from "@/lib/admin-api";
import { slugify } from "@/lib/utils";
import { Badge, Button, Card } from "@/components/ui/primitives";

interface AuditRow {
  id: string;
  actor_email: string;
  action: string;
  target_table: string | null;
  created_at: string;
}

export function EcosystemControlClient({
  initialDivisions,
  initialCategories,
  initialAnnouncements,
  initialGroups,
  auditLogs,
}: {
  initialDivisions: Division[];
  initialCategories: NewsCategory[];
  initialAnnouncements: AnnouncementItem[];
  initialGroups: ChatGroup[];
  auditLogs: AuditRow[];
}) {
  const [tab, setTab] = useState<
    "divisions" | "categories" | "announcements" | "groups" | "logs"
  >("divisions");
  const [divisions, setDivisions] = useState<Division[]>(initialDivisions);
  const [categories, setCategories] =
    useState<NewsCategory[]>(initialCategories);
  const [announcements, setAnnouncements] =
    useState<AnnouncementItem[]>(initialAnnouncements);
  const [groups, setGroups] = useState<ChatGroup[]>(initialGroups);
  const [msg, setMsg] = useState<string | null>(null);

  const [divForm, setDivForm] = useState({ name: "", description: "" });
  const [catForm, setCatForm] = useState({ name: "", description: "" });
  const [annForm, setAnnForm] = useState({
    title: "",
    content: "",
    target_role: "all",
    is_pinned: true,
  });
  const [groupForm, setGroupForm] = useState({
    name: "",
    description: "",
    group_type: "khusus",
  });

  const addDivision = async (e: React.FormEvent) => {
    e.preventDefault();
    const { data, error } = await adminCrud<Division>({
      table: "divisions",
      action: "insert",
      payload: {
        name: divForm.name.trim(),
        slug: slugify(divForm.name.trim()),
        description: divForm.description.trim(),
      },
    });
    if (!error && data) {
      setDivisions((prev) => [...prev, data]);
      setDivForm({ name: "", description: "" });
      setMsg("Divisi berhasil ditambahkan.");
    }
  };

  const deleteDivision = async (id: string) => {
    if (!window.confirm("Hapus divisi ini?")) return;
    const { error } = await adminCrud({
      table: "divisions",
      action: "delete",
      id,
    });
    if (!error) setDivisions((prev) => prev.filter((d) => d.id !== id));
  };

  const addCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    const { data, error } = await adminCrud<NewsCategory>({
      table: "news_categories",
      action: "insert",
      payload: {
        name: catForm.name.trim(),
        slug: slugify(catForm.name.trim()),
        description: catForm.description.trim(),
      },
    });
    if (!error && data) {
      setCategories((prev) => [...prev, data]);
      setCatForm({ name: "", description: "" });
      setMsg("Kategori berita berhasil ditambahkan.");
    }
  };

  const deleteCategory = async (id: string) => {
    if (!window.confirm("Hapus kategori berita ini?")) return;
    const { error } = await adminCrud({
      table: "news_categories",
      action: "delete",
      id,
    });
    if (!error) setCategories((prev) => prev.filter((c) => c.id !== id));
  };

  const addAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    const { data, error } = await adminCrud<AnnouncementItem>({
      table: "announcements",
      action: "insert",
      payload: { ...annForm, author_name: "Super Admin Gresik Mengajar" },
    });
    if (!error && data) {
      setAnnouncements((prev) => [data, ...prev]);
      setAnnForm({ title: "", content: "", target_role: "all", is_pinned: true });
      setMsg("Pengumuman internal berhasil diterbitkan.");
    }
  };

  const deleteAnnouncement = async (id: string) => {
    const { error } = await adminCrud({
      table: "announcements",
      action: "delete",
      id,
    });
    if (!error) setAnnouncements((prev) => prev.filter((a) => a.id !== id));
  };

  const addGroup = async (e: React.FormEvent) => {
    e.preventDefault();
    const { data, error } = await adminCrud<ChatGroup>({
      table: "chat_groups",
      action: "insert",
      payload: groupForm,
    });
    if (!error && data) {
      setGroups((prev) => [...prev, data]);
      setGroupForm({ name: "", description: "", group_type: "khusus" });
      setMsg("Grup chat berhasil dibuat.");
    }
  };

  const deleteGroup = async (id: string) => {
    if (!window.confirm("Hapus grup chat ini?")) return;
    const { error } = await adminCrud({
      table: "chat_groups",
      action: "delete",
      id,
    });
    if (!error) setGroups((prev) => prev.filter((g) => g.id !== id));
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#0F294A]">
          Kontrol Ekosistem &amp; Master Data (Super Admin)
        </h1>
        <p className="text-sm text-slate-500">
          Kelola penuh seluruh master data organisasi: Divisi, Kategori Berita,
          Pengumuman Internal, Grup Chat Ruang Relawan, dan Audit Log Sistem.
        </p>
      </div>

      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {[
          { id: "divisions", label: "Divisi Organisasi", icon: Building2 },
          { id: "categories", label: "Kategori Berita", icon: Tag },
          { id: "announcements", label: "Pengumuman Internal", icon: Megaphone },
          { id: "groups", label: "Grup Chat Relawan", icon: MessageSquare },
          { id: "logs", label: "Audit Log Sistem", icon: ShieldAlert },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as typeof tab)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold cursor-pointer transition ${
                tab === t.id
                  ? "bg-[#0F294A] text-white"
                  : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-50"
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {msg && (
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm font-medium text-emerald-800">
          {msg}
        </div>
      )}

      {tab === "divisions" && (
        <div className="space-y-4">
          <Card className="p-6">
            <form
              onSubmit={addDivision}
              className="grid grid-cols-1 sm:grid-cols-12 gap-3"
            >
              <input
                type="text"
                required
                placeholder="Nama Divisi *"
                value={divForm.name}
                onChange={(e) =>
                  setDivForm({ ...divForm, name: e.target.value })
                }
                className="sm:col-span-4 rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
              />
              <input
                type="text"
                placeholder="Deskripsi singkat divisi"
                value={divForm.description}
                onChange={(e) =>
                  setDivForm({ ...divForm, description: e.target.value })
                }
                className="sm:col-span-6 rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
              />
              <Button type="submit" variant="accent" className="sm:col-span-2">
                <Plus className="h-4 w-4" />
                <span>Tambah</span>
              </Button>
            </form>
          </Card>
          <Card className="divide-y divide-slate-100">
            {divisions.map((d) => (
              <div
                key={d.id}
                className="p-4 flex items-center justify-between gap-4"
              >
                <div>
                  <div className="font-bold text-sm text-[#0F294A]">
                    {d.name}
                  </div>
                  <div className="text-xs text-slate-500">{d.description}</div>
                </div>
                <button
                  type="button"
                  onClick={() => deleteDivision(d.id)}
                  className="rounded-lg border border-slate-200 p-2 text-red-600 hover:bg-red-50 cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </Card>
        </div>
      )}

      {tab === "categories" && (
        <div className="space-y-4">
          <Card className="p-6">
            <form
              onSubmit={addCategory}
              className="grid grid-cols-1 sm:grid-cols-12 gap-3"
            >
              <input
                type="text"
                required
                placeholder="Nama Kategori Berita *"
                value={catForm.name}
                onChange={(e) =>
                  setCatForm({ ...catForm, name: e.target.value })
                }
                className="sm:col-span-4 rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
              />
              <input
                type="text"
                placeholder="Deskripsi kategori"
                value={catForm.description}
                onChange={(e) =>
                  setCatForm({ ...catForm, description: e.target.value })
                }
                className="sm:col-span-6 rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
              />
              <Button type="submit" variant="accent" className="sm:col-span-2">
                <Plus className="h-4 w-4" />
                <span>Tambah</span>
              </Button>
            </form>
          </Card>
          <Card className="divide-y divide-slate-100">
            {categories.map((c) => (
              <div
                key={c.id}
                className="p-4 flex items-center justify-between gap-4"
              >
                <div>
                  <div className="font-bold text-sm text-[#0F294A]">
                    {c.name}
                  </div>
                  <div className="text-xs text-slate-500">{c.description}</div>
                </div>
                <button
                  type="button"
                  onClick={() => deleteCategory(c.id)}
                  className="rounded-lg border border-slate-200 p-2 text-red-600 hover:bg-red-50 cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </Card>
        </div>
      )}

      {tab === "announcements" && (
        <div className="space-y-4">
          <Card className="p-6">
            <form onSubmit={addAnnouncement} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  placeholder="Judul Pengumuman *"
                  value={annForm.title}
                  onChange={(e) =>
                    setAnnForm({ ...annForm, title: e.target.value })
                  }
                  className="rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
                />
                <select
                  value={annForm.target_role}
                  onChange={(e) =>
                    setAnnForm({ ...annForm, target_role: e.target.value })
                  }
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
                >
                  <option value="all">Semua Role</option>
                  <option value="relawan">Relawan</option>
                  <option value="kontributor">Kontributor</option>
                  <option value="pengurus">Pengurus</option>
                </select>
              </div>
              <textarea
                rows={2}
                required
                placeholder="Isi pengumuman..."
                value={annForm.content}
                onChange={(e) =>
                  setAnnForm({ ...annForm, content: e.target.value })
                }
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
              />
              <Button type="submit" variant="primary" size="sm">
                Terbitkan Pengumuman
              </Button>
            </form>
          </Card>
          <Card className="divide-y divide-slate-100">
            {announcements.map((a) => (
              <div
                key={a.id}
                className="p-4 flex items-center justify-between gap-4"
              >
                <div>
                  <Badge variant="blue" className="mb-1">
                    {a.target_role}
                  </Badge>
                  <div className="font-bold text-sm text-[#0F294A]">
                    {a.title}
                  </div>
                  <div className="text-xs text-slate-600">{a.content}</div>
                </div>
                <button
                  type="button"
                  onClick={() => deleteAnnouncement(a.id)}
                  className="rounded-lg border border-slate-200 p-2 text-red-600 hover:bg-red-50 cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </Card>
        </div>
      )}

      {tab === "groups" && (
        <div className="space-y-4">
          <Card className="p-6">
            <form
              onSubmit={addGroup}
              className="grid grid-cols-1 sm:grid-cols-12 gap-3"
            >
              <input
                type="text"
                required
                placeholder="Nama Grup Chat *"
                value={groupForm.name}
                onChange={(e) =>
                  setGroupForm({ ...groupForm, name: e.target.value })
                }
                className="sm:col-span-4 rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
              />
              <input
                type="text"
                placeholder="Deskripsi grup"
                value={groupForm.description}
                onChange={(e) =>
                  setGroupForm({ ...groupForm, description: e.target.value })
                }
                className="sm:col-span-6 rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
              />
              <Button type="submit" variant="accent" className="sm:col-span-2">
                <Plus className="h-4 w-4" />
                <span>Buat</span>
              </Button>
            </form>
          </Card>
          <Card className="divide-y divide-slate-100">
            {groups.map((g) => (
              <div
                key={g.id}
                className="p-4 flex items-center justify-between gap-4"
              >
                <div>
                  <div className="font-bold text-sm text-[#0F294A]">
                    {g.name}
                  </div>
                  <div className="text-xs text-slate-500">{g.description}</div>
                </div>
                <button
                  type="button"
                  onClick={() => deleteGroup(g.id)}
                  className="rounded-lg border border-slate-200 p-2 text-red-600 hover:bg-red-50 cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </Card>
        </div>
      )}

      {tab === "logs" && (
        <Card className="divide-y divide-slate-100 max-h-[500px] overflow-y-auto">
          {auditLogs.map((l) => (
            <div key={l.id} className="p-4 flex justify-between text-xs">
              <div>
                <div className="font-bold text-[#0F294A]">{l.action}</div>
                <div className="text-slate-500">
                  {l.actor_email} {l.target_table ? `• ${l.target_table}` : ""}
                </div>
              </div>
              <div className="text-slate-400">
                {new Date(l.created_at).toLocaleString("id-ID")}
              </div>
            </div>
          ))}
        </Card>
      )}
    </div>
  );
}
