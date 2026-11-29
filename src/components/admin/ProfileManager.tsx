"use client";

import React, { useState } from "react";
import { Loader2, Plus, Save, Trash2 } from "lucide-react";
import type { OrganizationalMember, OrgProfile } from "@/types/database";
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
  const [coverUrl, setCoverUrl] = useState(
    initialProfile?.cover_image_url || ""
  );
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const [members, setMembers] =
    useState<OrganizationalMember[]>(initialMembers);
  const [newMember, setNewMember] = useState({
    name: "",
    position: "",
    division: "Pengurus Inti",
    is_founder: false,
    bio: "",
    photo_url: "",
    display_order: initialMembers.length + 1,
  });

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

  const addMember = async (e: React.FormEvent) => {
    e.preventDefault();
    const { data, error } = await adminCrud<OrganizationalMember>({
      table: "organizational_members",
      action: "insert",
      payload: {
        ...newMember,
        photo_url: newMember.photo_url || null,
        is_active: true,
      },
    });
    if (!error && data) {
      setMembers((prev) => [...prev, data]);
      setNewMember({
        name: "",
        position: "",
        division: "Pengurus Inti",
        is_founder: false,
        bio: "",
        photo_url: "",
        display_order: members.length + 2,
      });
      setMsg("Pengurus berhasil ditambahkan.");
    } else if (error) {
      setMsg(error);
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
          Perbarui sejarah, visi, misi, tujuan organisasi, dan struktur
          pengurus.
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
        <h2 className="text-lg font-extrabold text-[#0F294A]">
          Struktur Organisasi & Pengurus
        </h2>
        <form
          onSubmit={addMember}
          className="grid grid-cols-1 gap-3 sm:grid-cols-4 items-end rounded-2xl bg-slate-50 p-4 border border-slate-200"
        >
          <input
            type="text"
            required
            placeholder="Nama Pengurus"
            value={newMember.name}
            onChange={(e) =>
              setNewMember({ ...newMember, name: e.target.value })
            }
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none"
          />
          <input
            type="text"
            required
            placeholder="Jabatan"
            value={newMember.position}
            onChange={(e) =>
              setNewMember({ ...newMember, position: e.target.value })
            }
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none"
          />
          <input
            type="text"
            placeholder="Divisi"
            value={newMember.division}
            onChange={(e) =>
              setNewMember({ ...newMember, division: e.target.value })
            }
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none"
          />
          <Button type="submit" variant="accent">
            <Plus className="h-4 w-4" />
            <span>Tambah Pengurus</span>
          </Button>
        </form>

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
              <button
                type="button"
                onClick={() => deleteMember(m.id)}
                className="rounded-lg border border-slate-200 p-2 text-red-600 hover:bg-red-50 cursor-pointer"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
