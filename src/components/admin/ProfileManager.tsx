"use client";

import React, { useState } from "react";
import { Edit3, Loader2, Plus, Save, Trash2, X } from "lucide-react";
import type { CoreValue, OrganizationalMember, OrgProfile } from "@/types/database";
import { adminCrud } from "@/lib/admin-api";
import { Button, Card } from "@/components/ui/primitives";
import { MediaUploadField } from "@/components/admin/MediaUploadField";

export function ProfileManager({
  initialProfile,
  initialMembers,
}: {
  initialProfile: OrgProfile | null;
  initialMembers: OrganizationalMember[];
}) {
  const [profileId, setProfileId] = useState(initialProfile?.id || "");
  const [history, setHistory] = useState(initialProfile?.history || "");
  const [background, setBackground] = useState(
    initialProfile?.background || ""
  );
  const [vision, setVision] = useState(initialProfile?.vision || "");
  const [missionText, setMissionText] = useState(
    (initialProfile?.mission || []).join("\n")
  );
  const [objectivesText, setObjectivesText] = useState(
    (initialProfile?.objectives || []).join("\n")
  );
  const [coreValues, setCoreValues] = useState<CoreValue[]>(
    initialProfile?.core_values || []
  );
  const [activityImagesText, setActivityImagesText] = useState(
    (initialProfile?.activity_images || []).join("\n")
  );
  const [coverUrl, setCoverUrl] = useState(
    initialProfile?.cover_image_url || ""
  );
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const [members, setMembers] =
    useState<OrganizationalMember[]>(initialMembers);
  const [editingMember, setEditingMember] =
    useState<Partial<OrganizationalMember> | null>(null);

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMsg(null);
    const payload = {
      history,
      background,
      vision,
      mission: missionText
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
      objectives: objectivesText
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
      core_values: coreValues.filter((v) => v.title.trim() !== ""),
      activity_images: activityImagesText
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
      cover_image_url: coverUrl || null,
    };

    if (profileId) {
      const { error } = await adminCrud({
        table: "profiles",
        action: "update",
        id: profileId,
        payload,
      });
      setMsg(error ? error : "Profil organisasi berhasil diperbarui.");
    } else {
      const { data, error } = await adminCrud<OrgProfile>({
        table: "profiles",
        action: "insert",
        payload,
      });
      if (!error && data) {
        setProfileId(data.id);
        setMsg("Profil organisasi berhasil disimpan.");
      } else {
        setMsg(error || "Gagal menyimpan.");
      }
    }
    setSaving(false);
  };

  const addCoreValue = () => {
    setCoreValues((prev) => [...prev, { title: "", description: "" }]);
  };

  const updateCoreValue = (
    idx: number,
    field: "title" | "description",
    val: string
  ) => {
    setCoreValues((prev) =>
      prev.map((item, i) => (i === idx ? { ...item, [field]: val } : item))
    );
  };

  const removeCoreValue = (idx: number) => {
    setCoreValues((prev) => prev.filter((_, i) => i !== idx));
  };

  const openNewMember = () => {
    setEditingMember({
      name: "",
      position: "",
      division: "Pengurus Inti",
      is_founder: false,
      bio: "",
      photo_url: "",
      display_order: members.length + 1,
      is_active: true,
    });
  };

  const saveMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingMember) return;

    const payload = {
      name: (editingMember.name || "").trim(),
      position: (editingMember.position || "").trim(),
      division: (editingMember.division || "Pengurus Inti").trim(),
      is_founder: Boolean(editingMember.is_founder),
      bio: editingMember.bio || null,
      photo_url: editingMember.photo_url || null,
      display_order: Number(editingMember.display_order || 0),
      is_active: editingMember.is_active ?? true,
    };

    if (editingMember.id) {
      const { data, error } = await adminCrud<OrganizationalMember>({
        table: "organizational_members",
        action: "update",
        id: editingMember.id,
        payload,
      });
      if (!error && data) {
        setMembers((prev) => prev.map((m) => (m.id === data.id ? data : m)));
        setEditingMember(null);
        setMsg("Data pengurus berhasil diperbarui.");
      } else if (error) {
        setMsg(error);
      }
    } else {
      const { data, error } = await adminCrud<OrganizationalMember>({
        table: "organizational_members",
        action: "insert",
        payload,
      });
      if (!error && data) {
        setMembers((prev) => [...prev, data]);
        setEditingMember(null);
        setMsg("Pengurus baru berhasil ditambahkan.");
      } else if (error) {
        setMsg(error);
      }
    }
  };

  const deleteMember = async (id: string) => {
    if (!window.confirm("Hapus pengurus ini?")) return;
    const { error } = await adminCrud({
      table: "organizational_members",
      action: "delete",
      id,
    });
    if (!error) {
      setMembers((prev) => prev.filter((m) => m.id !== id));
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-[#0F294A]">
          Manajemen Profil & Pengurus
        </h1>
        <p className="text-sm text-slate-500">
          Perbarui sejarah, visi, misi, nilai komunitas, tujuan organisasi,
          foto kegiatan, dan struktur pengurus.
        </p>
      </div>

      {msg && (
        <div className="rounded-xl bg-sky-50 border border-sky-200 px-4 py-3 text-sm font-medium text-[#0F294A]">
          {msg}
        </div>
      )}

      <Card className="p-6 sm:p-8">
        <form onSubmit={saveProfile} className="space-y-5">
          <MediaUploadField
            label="Foto Sampul Halaman Profil"
            value={coverUrl}
            onChange={setCoverUrl}
            folder="profile"
          />

          <div>
            <label className="block text-xs font-bold uppercase text-slate-600 mb-1.5">
              Latar Belakang Singkat
            </label>
            <textarea
              rows={3}
              value={background}
              onChange={(e) => setBackground(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-slate-600 mb-1.5">
              Sejarah Gresik Mengajar
            </label>
            <textarea
              rows={4}
              value={history}
              onChange={(e) => setHistory(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-slate-600 mb-1.5">
              Visi Organisasi
            </label>
            <textarea
              rows={2}
              value={vision}
              onChange={(e) => setVision(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1.5">
                Misi (Satu poin per baris)
              </label>
              <textarea
                rows={5}
                value={missionText}
                onChange={(e) => setMissionText(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1.5">
                Tujuan Strategis (Satu poin per baris)
              </label>
              <textarea
                rows={5}
                value={objectivesText}
                onChange={(e) => setObjectivesText(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none"
              />
            </div>
          </div>

          {/* Nilai-Nilai Komunitas */}
          <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold uppercase text-slate-600">
                Nilai-Nilai Komunitas
              </label>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={addCoreValue}
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Tambah Nilai</span>
              </Button>
            </div>
            {coreValues.map((cv, idx) => (
              <div
                key={idx}
                className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-start bg-white p-3 rounded-xl border border-slate-200"
              >
                <input
                  type="text"
                  placeholder="Judul Nilai"
                  value={cv.title}
                  onChange={(e) =>
                    updateCoreValue(idx, "title", e.target.value)
                  }
                  className="sm:col-span-4 rounded-lg border border-slate-200 px-3 py-1.5 text-sm outline-none"
                />
                <input
                  type="text"
                  placeholder="Deskripsi singkat"
                  value={cv.description}
                  onChange={(e) =>
                    updateCoreValue(idx, "description", e.target.value)
                  }
                  className="sm:col-span-7 rounded-lg border border-slate-200 px-3 py-1.5 text-sm outline-none"
                />
                <button
                  type="button"
                  onClick={() => removeCoreValue(idx)}
                  className="sm:col-span-1 flex items-center justify-center rounded-lg border border-slate-200 p-2 text-red-600 hover:bg-red-50 cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-slate-600 mb-1.5">
              URL Foto Kegiatan Organisasi (Satu URL per baris)
            </label>
            <textarea
              rows={3}
              value={activityImagesText}
              onChange={(e) => setActivityImagesText(e.target.value)}
              placeholder="https://..."
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-mono outline-none"
            />
          </div>

          <Button type="submit" variant="primary" disabled={saving}>
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            <span>Simpan Profil Organisasi</span>
          </Button>
        </form>
      </Card>

      {/* Pengurus */}
      <Card className="p-6 sm:p-8 space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-extrabold text-[#0F294A]">
            Struktur Organisasi & Pengurus
          </h2>
          <Button type="button" variant="accent" onClick={openNewMember}>
            <Plus className="h-4 w-4" />
            <span>Tambah Pengurus</span>
          </Button>
        </div>

        {editingMember && (
          <form
            onSubmit={saveMember}
            className="rounded-2xl bg-slate-50 p-5 border border-[#1E88E5]/40 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-sm text-[#0F294A]">
                {editingMember.id ? "Edit Pengurus" : "Tambah Pengurus Baru"}
              </h3>
              <button
                type="button"
                onClick={() => setEditingMember(null)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <input
                type="text"
                required
                placeholder="Nama Lengkap"
                value={editingMember.name || ""}
                onChange={(e) =>
                  setEditingMember({ ...editingMember, name: e.target.value })
                }
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none"
              />
              <input
                type="text"
                required
                placeholder="Jabatan"
                value={editingMember.position || ""}
                onChange={(e) =>
                  setEditingMember({
                    ...editingMember,
                    position: e.target.value,
                  })
                }
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none"
              />
              <input
                type="text"
                placeholder="Divisi"
                value={editingMember.division || ""}
                onChange={(e) =>
                  setEditingMember({
                    ...editingMember,
                    division: e.target.value,
                  })
                }
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none"
              />
            </div>
            <MediaUploadField
              label="Foto Pengurus (Opsional)"
              value={editingMember.photo_url || ""}
              onChange={(url) =>
                setEditingMember({ ...editingMember, photo_url: url })
              }
              folder="members"
            />
            <textarea
              rows={2}
              placeholder="Bio singkat"
              value={editingMember.bio || ""}
              onChange={(e) =>
                setEditingMember({ ...editingMember, bio: e.target.value })
              }
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none"
            />
            <div className="flex flex-wrap items-center justify-between gap-3">
              <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                <input
                  type="checkbox"
                  checked={Boolean(editingMember.is_founder)}
                  onChange={(e) =>
                    setEditingMember({
                      ...editingMember,
                      is_founder: e.target.checked,
                    })
                  }
                />
                <span>Tandai sebagai Pendiri (Founder)</span>
              </label>
              <Button type="submit" variant="primary" size="sm">
                Simpan Pengurus
              </Button>
            </div>
          </form>
        )}

        <div className="divide-y divide-slate-100">
          {members.map((m) => (
            <div
              key={m.id}
              className="flex items-center justify-between py-3 gap-4"
            >
              <div>
                <div className="font-bold text-sm text-[#0F294A]">
                  {m.name}{" "}
                  {m.is_founder && (
                    <span className="text-xs text-[#F97316]">(Pendiri)</span>
                  )}
                </div>
                <div className="text-xs text-slate-500">
                  {m.position} &bull; {m.division}
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setEditingMember(m)}
                  className="rounded-lg border border-slate-200 p-2 text-[#1E88E5] hover:bg-sky-50 cursor-pointer"
                >
                  <Edit3 className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => deleteMember(m.id)}
                  className="rounded-lg border border-slate-200 p-2 text-red-600 hover:bg-red-50 cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
