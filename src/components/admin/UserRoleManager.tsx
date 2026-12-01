"use client";

import React, { useState } from "react";
import { Loader2, Plus, ShieldCheck, Trash2, UserCheck } from "lucide-react";
import type { AdminUser, StaffRole } from "@/types/database";
import { adminCrud } from "@/lib/admin-api";
import { formatDateIndo } from "@/lib/utils";
import { Badge, Button, Card } from "@/components/ui/primitives";

export function UserRoleManager({
  initialUsers,
}: {
  initialUsers: AdminUser[];
}) {
  const [users, setUsers] = useState<AdminUser[]>(initialUsers);
  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [role, setRole] = useState<"kontributor" | "pengurus">("kontributor");
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMsg(null);

    const normalizedEmail = email.trim().toLowerCase();
    const { data, error } = await adminCrud<AdminUser>({
      table: "admin_users",
      action: "insert",
      payload: {
        email: normalizedEmail,
        full_name: fullName.trim(),
        role,
        is_active: true,
      },
    });

    if (error) {
      setMsg({ type: "error", text: error });
    } else if (data) {
      setUsers((prev) => [...prev, data]);
      setEmail("");
      setFullName("");
      setMsg({
        type: "success",
        text: `Pengguna ${data.email} berhasil ditambahkan sebagai ${data.role}.`,
      });
    }
    setSaving(false);
  };

  const handleChangeRole = async (
    user: AdminUser,
    newRole: "kontributor" | "pengurus"
  ) => {
    if (user.role === "super_admin") return;
    const { data, error } = await adminCrud<AdminUser>({
      table: "admin_users",
      action: "update",
      id: user.id,
      payload: { role: newRole },
    });
    if (!error && data) {
      setUsers((prev) => prev.map((u) => (u.id === data.id ? data : u)));
      setMsg({
        type: "success",
        text: `Role ${user.email} diubah menjadi ${newRole}.`,
      });
    } else if (error) {
      setMsg({ type: "error", text: error });
    }
  };

  const handleToggleActive = async (user: AdminUser) => {
    if (user.role === "super_admin") return;
    const { data, error } = await adminCrud<AdminUser>({
      table: "admin_users",
      action: "update",
      id: user.id,
      payload: { is_active: !user.is_active },
    });
    if (!error && data) {
      setUsers((prev) => prev.map((u) => (u.id === data.id ? data : u)));
    } else if (error) {
      setMsg({ type: "error", text: error });
    }
  };

  const handleDelete = async (user: AdminUser) => {
    if (user.role === "super_admin") return;
    if (!window.confirm(`Hapus akses ${user.email}?`)) return;
    const { error } = await adminCrud({
      table: "admin_users",
      action: "delete",
      id: user.id,
    });
    if (!error) {
      setUsers((prev) => prev.filter((u) => u.id !== user.id));
      setMsg({ type: "success", text: `Akses ${user.email} dihapus.` });
    } else {
      setMsg({ type: "error", text: error });
    }
  };

  const roleAccessDesc = (r: StaffRole) => {
    if (r === "super_admin") return "Akses Penuh Seluruh Sistem";
    if (r === "kontributor") return "Manajemen Berita & Dokumentasi";
    return "Manajemen Program & Kemitraan";
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#0F294A]">
          Kelola Pengguna & Role Akses
        </h1>
        <p className="text-sm text-slate-500">
          Tambahkan akun Gmail untuk <strong>Kontributor</strong> (Berita &amp;
          Dokumentasi) atau <strong>Pengurus</strong> (Program &amp; Kemitraan).
          Pengguna yang ditambahkan dapat login melalui{" "}
          <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">
            /admin/staff-login
          </code>
          .
        </p>
      </div>

      {msg && (
        <div
          className={`rounded-xl px-4 py-3 text-sm font-medium border ${
            msg.type === "success"
              ? "bg-emerald-50 text-emerald-800 border-emerald-200"
              : "bg-red-50 text-red-800 border-red-200"
          }`}
        >
          {msg.text}
        </div>
      )}

      {/* Form Tambah Pengguna */}
      <Card className="p-6">
        <h2 className="flex items-center gap-2 text-base font-bold text-[#0F294A] mb-4">
          <UserCheck className="h-5 w-5 text-[#1E88E5]" />
          <span>Tambah Akun Kontributor / Pengurus</span>
        </h2>
        <form
          onSubmit={handleAdd}
          className="grid grid-cols-1 gap-3 sm:grid-cols-12 items-end"
        >
          <div className="sm:col-span-4">
            <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
              Email Google (Gmail) *
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@gmail.com"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#1E88E5]"
            />
          </div>
          <div className="sm:col-span-3">
            <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
              Nama Lengkap *
            </label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Nama Pengelola"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#1E88E5]"
            />
          </div>
          <div className="sm:col-span-3">
            <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
              Role Akses *
            </label>
            <select
              value={role}
              onChange={(e) =>
                setRole(e.target.value as "kontributor" | "pengurus")
              }
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none"
            >
              <option value="kontributor">
                Kontributor (Berita &amp; Dokumentasi)
              </option>
              <option value="pengurus">
                Pengurus (Program &amp; Kemitraan)
              </option>
            </select>
          </div>
          <div className="sm:col-span-2">
            <Button
              type="submit"
              variant="accent"
              disabled={saving}
              className="w-full h-[42px]"
            >
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Plus className="h-4 w-4" />
              )}
              <span>Tambah</span>
            </Button>
          </div>
        </form>
      </Card>

      {/* Tabel Daftar Pengguna */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs font-bold uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3.5">Pengguna</th>
                <th className="px-5 py-3.5">Role &amp; Hak Akses</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5">Login Terakhir</th>
                <th className="px-5 py-3.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-slate-50/50">
                  <td className="px-5 py-4">
                    <div className="font-bold text-[#0F294A]">
                      {u.full_name}
                    </div>
                    <div className="text-xs text-slate-500">{u.email}</div>
                  </td>
                  <td className="px-5 py-4">
                    {u.role === "super_admin" ? (
                      <div className="inline-flex items-center gap-1.5 rounded-full bg-[#0F294A] px-3 py-1 text-xs font-bold text-white">
                        <ShieldCheck className="h-3.5 w-3.5 text-[#F97316]" />
                        <span>Super Admin</span>
                      </div>
                    ) : (
                      <select
                        value={u.role}
                        onChange={(e) =>
                          handleChangeRole(
                            u,
                            e.target.value as "kontributor" | "pengurus"
                          )
                        }
                        className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-[#0F294A] outline-none"
                      >
                        <option value="kontributor">Kontributor</option>
                        <option value="pengurus">Pengurus</option>
                      </select>
                    )}
                    <div className="text-[11px] text-slate-500 mt-1">
                      {roleAccessDesc(u.role)}
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    <Badge variant={u.is_active ? "green" : "default"}>
                      {u.is_active ? "Aktif" : "Nonaktif"}
                    </Badge>
                  </td>
                  <td className="px-5 py-4 text-xs text-slate-500">
                    {formatDateIndo(u.last_login_at)}
                  </td>
                  <td className="px-5 py-4 text-right space-x-2 whitespace-nowrap">
                    {u.role !== "super_admin" && (
                      <>
                        <button
                          type="button"
                          onClick={() => handleToggleActive(u)}
                          className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
                        >
                          {u.is_active ? "Nonaktifkan" : "Aktifkan"}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(u)}
                          className="inline-flex items-center justify-center rounded-lg border border-slate-200 p-1.5 text-red-600 hover:bg-red-50 cursor-pointer"
                          title="Hapus Pengguna"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
