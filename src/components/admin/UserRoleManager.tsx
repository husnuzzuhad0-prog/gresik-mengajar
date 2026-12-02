"use client";

import React, { useState } from "react";
import {
  KeyRound,
  Loader2,
  Plus,
  ShieldCheck,
  Trash2,
  UserCheck,
} from "lucide-react";
import type { AdminUser, StaffRole, UserAccount } from "@/types/database";
import { adminCrud } from "@/lib/admin-api";
import { formatDateIndo } from "@/lib/utils";
import { Badge, Button, Card } from "@/components/ui/primitives";

const PENGURUS_PERMS = [
  { key: "relawan", label: "Manajemen & Verifikasi Relawan" },
  { key: "program", label: "Manajemen Program" },
  { key: "kemitraan", label: "Manajemen Kemitraan" },
  { key: "smms", label: "Social Media (SMMS)" },
  { key: "jadwal", label: "Jadwal Kegiatan" },
  { key: "rencana_kerja", label: "Rencana Kerja" },
  { key: "pengumuman", label: "Pengumuman Internal" },
  { key: "sertifikat", label: "Distribusi Sertifikat" },
];

export function UserRoleManager({
  initialUsers,
  allAccounts = [],
}: {
  initialUsers: AdminUser[];
  allAccounts?: UserAccount[];
}) {
  const [users, setUsers] = useState<AdminUser[]>(initialUsers);
  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [role, setRole] = useState<"kontributor" | "pengurus">("kontributor");
  const [selectedPerms, setSelectedPerms] = useState<string[]>(
    PENGURUS_PERMS.map((p) => p.key)
  );
  const [saving, setSaving] = useState(false);

  // Kredensial Super Admin & Bantuan Reset Password
  const [saUsername, setSaUsername] = useState("superadmin");
  const [saPassword, setSaPassword] = useState("");
  const [resetEmail, setResetEmail] = useState("");
  const [resetPass, setResetPass] = useState("");
  const [assistLoading, setAssistLoading] = useState(false);

  const [msg, setMsg] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const toggleNewPerm = (key: string) => {
    setSelectedPerms((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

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
        permissions:
          role === "pengurus" ? selectedPerms : ["berita", "dokumentasi", "smms"],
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

  const handleToggleUserPerm = async (user: AdminUser, permKey: string) => {
    const current = user.permissions || PENGURUS_PERMS.map((p) => p.key);
    const next = current.includes(permKey)
      ? current.filter((k) => k !== permKey)
      : [...current, permKey];

    const { data, error } = await adminCrud<AdminUser>({
      table: "admin_users",
      action: "update",
      id: user.id,
      payload: { permissions: next },
    });
    if (!error && data) {
      setUsers((prev) => prev.map((u) => (u.id === data.id ? data : u)));
      setMsg({
        type: "success",
        text: `Hak akses untuk ${user.full_name} diperbarui.`,
      });
    }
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

  const handleSetupSuperAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAssistLoading(true);
    setMsg(null);
    try {
      const res = await fetch("/api/admin/users/account-assist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "setup_super_admin_credentials",
          username: saUsername,
          newPassword: saPassword,
        }),
      });
      const json = await res.json();
      setMsg({
        type: res.ok ? "success" : "error",
        text: json.message || json.error,
      });
      if (res.ok) setSaPassword("");
    } finally {
      setAssistLoading(false);
    }
  };

  const handleResetUserPass = async (e: React.FormEvent) => {
    e.preventDefault();
    setAssistLoading(true);
    setMsg(null);
    try {
      const res = await fetch("/api/admin/users/account-assist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "reset_user_password",
          email: resetEmail,
          newPassword: resetPass,
        }),
      });
      const json = await res.json();
      setMsg({
        type: res.ok ? "success" : "error",
        text: json.message || json.error,
      });
      if (res.ok) setResetPass("");
    } finally {
      setAssistLoading(false);
    }
  };

  const roleAccessDesc = (r: StaffRole) => {
    if (r === "super_admin") return "Akses Penuh Seluruh Sistem";
    if (r === "kontributor") return "Kontributor (Berita, Dokumentasi) + Relawan";
    return "Pengurus (3 Role: Pengurus, Kontributor, Relawan)";
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#0F294A]">
          Kelola Pengguna, Role &amp; Hak Akses Pengurus
        </h1>
        <p className="text-sm text-slate-500">
          Tambahkan akun Gmail untuk <strong>Kontributor</strong> atau{" "}
          <strong>Pengurus</strong>, atur hak akses spesifik tiap Pengurus, dan
          bantu pemulihan password pengguna.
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
      <Card className="p-6 space-y-4">
        <h2 className="flex items-center gap-2 text-base font-bold text-[#0F294A]">
          <UserCheck className="h-5 w-5 text-[#1E88E5]" />
          <span>Tambah Akun Kontributor / Pengurus</span>
        </h2>
        <form onSubmit={handleAdd} className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-12 items-end">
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
                  Kontributor (2 Role: Kontributor, Relawan)
                </option>
                <option value="pengurus">
                  Pengurus (3 Role: Pengurus, Kontributor, Relawan)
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
          </div>

          {role === "pengurus" && (
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-4">
              <div className="text-xs font-bold uppercase text-slate-500 mb-2">
                Pilih Modul yang Dapat Diakses oleh Pengurus Ini:
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                {PENGURUS_PERMS.map((p) => (
                  <label
                    key={p.key}
                    className="flex items-center gap-2 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={selectedPerms.includes(p.key)}
                      onChange={() => toggleNewPerm(p.key)}
                    />
                    <span>{p.label}</span>
                  </label>
                ))}
              </div>
            </div>
          )}
        </form>
      </Card>

      {/* Tabel Daftar Pengguna + Manajemen Hak Akses per Pengurus */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs font-bold uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3.5">Pengguna</th>
                <th className="px-5 py-3.5">Role &amp; Hak Akses Pengurus</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5">Login Terakhir</th>
                <th className="px-5 py-3.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-slate-50/50 align-top">
                  <td className="px-5 py-4">
                    <div className="font-bold text-[#0F294A]">
                      {u.full_name}
                    </div>
                    <div className="text-xs text-slate-500">{u.email}</div>
                  </td>
                  <td className="px-5 py-4 space-y-2">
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
                    <div className="text-[11px] text-slate-500">
                      {roleAccessDesc(u.role)}
                    </div>

                    {u.role === "pengurus" && (
                      <div className="pt-1 flex flex-wrap gap-1.5">
                        {PENGURUS_PERMS.map((p) => {
                          const has = (
                            u.permissions || PENGURUS_PERMS.map((x) => x.key)
                          ).includes(p.key);
                          return (
                            <button
                              key={p.key}
                              type="button"
                              onClick={() => handleToggleUserPerm(u, p.key)}
                              className={`rounded-md px-2 py-0.5 text-[10px] font-bold border cursor-pointer transition ${
                                has
                                  ? "bg-sky-50 border-sky-300 text-[#0F294A]"
                                  : "bg-slate-100 border-slate-200 text-slate-400 line-through"
                              }`}
                            >
                              {has ? "✓ " : ""}
                              {p.label}
                            </button>
                          );
                        })}
                      </div>
                    )}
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

      {/* Kredensial Super Admin & Bantuan Reset Password */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-6 space-y-4">
          <h2 className="flex items-center gap-2 text-base font-bold text-[#0F294A]">
            <ShieldCheck className="h-5 w-5 text-[#F97316]" />
            <span>Username &amp; Password Super Admin</span>
          </h2>
          <p className="text-xs text-slate-500">
            Atur username dan password untuk akun{" "}
            <strong>husnuzzuhad0@gmail.com</strong> agar dapat login via{" "}
            <code>/login</code> selain Google OAuth.
          </p>
          <form onSubmit={handleSetupSuperAdmin} className="space-y-3">
            <input
              type="text"
              required
              value={saUsername}
              onChange={(e) => setSaUsername(e.target.value)}
              placeholder="Username Super Admin"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
            />
            <input
              type="password"
              required
              minLength={6}
              value={saPassword}
              onChange={(e) => setSaPassword(e.target.value)}
              placeholder="Password baru (min. 6 karakter)"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
            />
            <Button type="submit" variant="primary" size="sm" disabled={assistLoading}>
              Simpan Kredensial Super Admin
            </Button>
          </form>
        </Card>

        <Card className="p-6 space-y-4">
          <h2 className="flex items-center gap-2 text-base font-bold text-[#0F294A]">
            <KeyRound className="h-5 w-5 text-[#1E88E5]" />
            <span>Bantuan Reset Password Pengguna</span>
          </h2>
          <p className="text-xs text-slate-500">
            Bantu Pengurus, Kontributor, atau Relawan yang lupa password dengan
            menetapkan password sementara.
          </p>
          <form onSubmit={handleResetUserPass} className="space-y-3">
            <input
              type="email"
              required
              list="all-user-emails"
              value={resetEmail}
              onChange={(e) => setResetEmail(e.target.value)}
              placeholder="Pilih atau ketik email pengguna..."
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
            />
            <datalist id="all-user-emails">
              {allAccounts.map((a) => (
                <option key={a.id} value={a.email}>
                  {a.full_name} (@{a.username})
                </option>
              ))}
            </datalist>
            <input
              type="password"
              required
              minLength={6}
              value={resetPass}
              onChange={(e) => setResetPass(e.target.value)}
              placeholder="Password sementara baru (min. 6 karakter)"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
            />
            <Button type="submit" variant="accent" size="sm" disabled={assistLoading}>
              Reset Password Pengguna
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
