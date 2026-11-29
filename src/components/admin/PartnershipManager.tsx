"use client";

import React, { useState } from "react";
import { Edit3, Loader2, Plus, Trash2, X } from "lucide-react";
import type { Partnership, PartnershipStatus } from "@/types/database";
import { adminCrud } from "@/lib/admin-api";
import { Badge, Button, Card } from "@/components/ui/primitives";
import { MediaUploadField } from "@/components/admin/MediaUploadField";

export function PartnershipManager({
  initialPartnerships,
}: {
  initialPartnerships: Partnership[];
}) {
  const [partners, setPartners] = useState<Partnership[]>(initialPartnerships);
  const [editing, setEditing] = useState<Partial<Partnership> | null>(null);
  const [saving, setSaving] = useState(false);

  const openNew = () => {
    setEditing({
      partner_name: "",
      partner_type: "Sekolah / Lembaga Pendidikan",
      logo_url: "",
      profile_description: "",
      status: "active",
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    const payload = {
      partner_name: (editing.partner_name || "").trim(),
      partner_type: editing.partner_type || "Sekolah / Lembaga Pendidikan",
      logo_url: editing.logo_url || null,
      profile_description: (editing.profile_description || "").trim(),
      status: (editing.status || "active") as PartnershipStatus,
    };

    if (editing.id) {
      const { data, error } = await adminCrud<Partnership>({
        table: "partnerships",
        action: "update",
        id: editing.id,
        payload,
      });
      if (!error && data) {
        setPartners((prev) => prev.map((p) => (p.id === data.id ? data : p)));
        setEditing(null);
      }
    } else {
      const { data, error } = await adminCrud<Partnership>({
        table: "partnerships",
        action: "insert",
        payload,
      });
      if (!error && data) {
        setPartners((prev) => [data, ...prev]);
        setEditing(null);
      }
    }
    setSaving(false);
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Hapus mitra ini?")) return;
    const { error } = await adminCrud({
      table: "partnerships",
      action: "delete",
      id,
    });
    if (!error) {
      setPartners((prev) => prev.filter((p) => p.id !== id));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#0F294A]">
            Manajemen Kemitraan
          </h1>
          <p className="text-sm text-slate-500">
            Kelola daftar mitra resmi, logo, dan tinjau pengajuan kemitraan baru.
          </p>
        </div>
        <Button onClick={openNew} variant="accent">
          <Plus className="h-4 w-4" />
          <span>Tambah Mitra</span>
        </Button>
      </div>

      {editing && (
        <Card className="p-6 border-[#1E88E5]/40 shadow-lg">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-[#0F294A]">
              {editing.id ? "Edit Mitra" : "Tambah Mitra Baru"}
            </h2>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <input
                type="text"
                required
                placeholder="Nama Mitra"
                value={editing.partner_name || ""}
                onChange={(e) =>
                  setEditing({ ...editing, partner_name: e.target.value })
                }
                className="rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none"
              />
              <input
                type="text"
                placeholder="Kategori Mitra"
                value={editing.partner_type || ""}
                onChange={(e) =>
                  setEditing({ ...editing, partner_type: e.target.value })
                }
                className="rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none"
              />
              <select
                value={editing.status || "active"}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    status: e.target.value as PartnershipStatus,
                  })
                }
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none"
              >
                <option value="active">Aktif (Tampil Publik)</option>
                <option value="pending">Pending (Menunggu Tinjauan)</option>
                <option value="archived">Diarsipkan</option>
              </select>
            </div>
            <MediaUploadField
              label="Logo Mitra"
              value={editing.logo_url || ""}
              onChange={(url) => setEditing({ ...editing, logo_url: url })}
              folder="partners"
            />
            <textarea
              rows={3}
              required
              placeholder="Profil singkat mitra & bentuk kolaborasi"
              value={editing.profile_description || ""}
              onChange={(e) =>
                setEditing({ ...editing, profile_description: e.target.value })
              }
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none"
            />
            <Button type="submit" variant="primary" disabled={saving}>
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>Simpan Mitra</span>
            </Button>
          </form>
        </Card>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {partners.map((p) => (
          <Card key={p.id} className="p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <Badge
                  variant={
                    p.status === "active"
                      ? "green"
                      : p.status === "pending"
                      ? "orange"
                      : "default"
                  }
                >
                  {p.status}
                </Badge>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => setEditing(p)}
                    className="rounded-lg border border-slate-200 p-1.5 text-[#1E88E5] cursor-pointer"
                  >
                    <Edit3 className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(p.id)}
                    className="rounded-lg border border-slate-200 p-1.5 text-red-600 cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
              <h3 className="font-bold text-[#0F294A]">{p.partner_name}</h3>
              <p className="text-xs text-[#1E88E5] font-semibold">
                {p.partner_type}
              </p>
              <p className="text-xs text-slate-600 mt-2">
                {p.profile_description}
              </p>
              {p.contact_person && (
                <p className="text-xs text-slate-500 mt-2">
                  PIC: {p.contact_person} ({p.contact_whatsapp || p.contact_email})
                </p>
              )}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
