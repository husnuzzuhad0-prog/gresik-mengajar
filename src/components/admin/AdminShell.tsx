"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  Building2,
  ExternalLink,
  FolderKanban,
  Handshake,
  Images,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  MessageSquareQuote,
  Newspaper,
  Settings,
  Share2,
  ShieldCheck,
  UserCog,
  Users,
  X,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";
import type { StaffRole } from "@/types/database";

const ADMIN_NAV: Array<{
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  roles: StaffRole[];
  permKey?: string;
}> = [
  {
    label: "Dashboard Utama",
    href: "/admin",
    icon: LayoutDashboard,
    roles: ["super_admin", "kontributor", "pengurus"],
  },
  {
    label: "Manajemen Berita",
    href: "/admin/berita",
    icon: Newspaper,
    roles: ["super_admin", "kontributor"],
  },
  {
    label: "Manajemen Dokumentasi",
    href: "/admin/dokumentasi",
    icon: Images,
    roles: ["super_admin", "kontributor"],
  },
  {
    label: "Manajemen Program",
    href: "/admin/program",
    icon: FolderKanban,
    roles: ["super_admin", "pengurus"],
    permKey: "program",
  },
  {
    label: "Manajemen Kemitraan",
    href: "/admin/kemitraan",
    icon: Handshake,
    roles: ["super_admin", "pengurus"],
    permKey: "kemitraan",
  },
  {
    label: "Social Media (SMMS)",
    href: "/admin/smms",
    icon: Share2,
    roles: ["super_admin", "kontributor", "pengurus"],
    permKey: "smms",
  },
  {
    label: "Testimoni Relawan",
    href: "/admin/testimoni",
    icon: MessageSquareQuote,
    roles: ["super_admin"],
  },
  {
    label: "Profil & Pengurus",
    href: "/admin/profil",
    icon: Building2,
    roles: ["super_admin"],
  },
  {
    label: "Manajemen Relawan",
    href: "/admin/relawan",
    icon: Users,
    roles: ["super_admin", "pengurus"],
    permKey: "relawan",
  },
  {
    label: "Pesan Masuk",
    href: "/admin/pesan",
    icon: Mail,
    roles: ["super_admin"],
  },
  {
    label: "Kelola Pengguna & Role",
    href: "/admin/users",
    icon: UserCog,
    roles: ["super_admin"],
  },
  {
    label: "Kontrol Ekosistem",
    href: "/admin/ekosistem",
    icon: ShieldCheck,
    roles: ["super_admin"],
  },
  {
    label: "Pengaturan Website",
    href: "/admin/pengaturan",
    icon: Settings,
    roles: ["super_admin"],
  },
];

const ROLE_LABELS: Record<StaffRole, string> = {
  super_admin: "Super Admin",
  kontributor: "Kontributor",
  pengurus: "Pengurus",
};

export function AdminShell({
  userEmail,
  role,
  primaryRole,
  permissions = ["*"],
  children,
}: {
  userEmail: string;
  role: StaffRole;
  primaryRole?: StaffRole;
  permissions?: string[];
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const visibleNav = ADMIN_NAV.filter((item) => {
    if (!item.roles.includes(role)) return false;
    if (role === "pengurus" && item.permKey && !permissions.includes("*")) {
      return permissions.includes(item.permKey);
    }
    return true;
  });

  const effPrimary = primaryRole || role;
  const switchOptions: StaffRole[] =
    effPrimary === "pengurus"
      ? ["pengurus", "kontributor"]
      : [];

  const handleQuickSwitch = async (targetRole: string) => {
    const res = await fetch("/api/portal/switch-role", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ targetRole }),
    });
    if (res.ok) {
      window.location.href =
        targetRole === "relawan" ? "/portal/relawan" : "/admin";
    }
  };

  const handleLogout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    window.location.href =
      role === "super_admin" ? "/admin/login" : "/admin/staff-login";
  };

  return (
    <div className="min-h-screen flex bg-slate-50">
      {/* Sidebar Desktop & Mobile */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 w-68 bg-[#0F294A] text-white flex flex-col transition-transform duration-300 lg:static lg:translate-x-0",
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex h-16 items-center justify-between px-5 border-b border-white/10">
          <Link href="/admin" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#1E88E5]">
              <BookOpen className="h-5 w-5" />
            </div>
            <div className="leading-tight">
              <span className="block text-sm font-extrabold">
                GRESIK MENGAJAR
              </span>
              <span className="block text-[10px] text-sky-300">
                Panel {ROLE_LABELS[role]}
              </span>
            </div>
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden text-slate-300 hover:text-white cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {visibleNav.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/admin"
                ? pathname === "/admin"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors",
                  active
                    ? "bg-[#1E88E5] text-white shadow-sm"
                    : "text-slate-300 hover:bg-white/10 hover:text-white"
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/10 space-y-3">
          <div className="rounded-xl bg-white/5 px-3 py-2.5">
            <div className="text-[10px] uppercase tracking-wider text-sky-300 font-bold">
              {ROLE_LABELS[role]}
            </div>
            <div className="text-xs font-medium text-white truncate">
              {userEmail}
            </div>
          </div>
          <Link
            href="/portal/pengurus"
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#1E88E5]/80 px-3 py-2 text-xs font-semibold text-white hover:bg-[#1E88E5] transition"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            <span>Portal Organisasi (/portal)</span>
          </Link>
          <Link
            href="/"
            target="_blank"
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-white/10 px-3 py-2 text-xs font-semibold text-white hover:bg-white/20 transition"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            <span>Lihat Website Publik</span>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-red-500/90 px-3 py-2 text-xs font-bold text-white hover:bg-red-600 transition cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-8">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden rounded-xl border border-slate-200 p-2 text-slate-600 cursor-pointer"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div className="text-sm font-semibold text-slate-500 hidden sm:block">
            Panel Pengelola Konten Resmi Gresik Mengajar
          </div>
          <div className="flex items-center gap-2">
            {(effPrimary === "pengurus" || effPrimary === "kontributor") && (
              <select
                value={role}
                onChange={(e) => handleQuickSwitch(e.target.value)}
                aria-label="Ganti Role Aktif"
                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-[#0F294A] outline-none cursor-pointer"
              >
                {effPrimary === "pengurus" && (
                  <option value="pengurus">Role: Pengurus</option>
                )}
                <option value="kontributor">Role: Kontributor</option>
                <option value="relawan">Role: Relawan</option>
              </select>
            )}
            <div className="text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-full px-3 py-1">
              {ROLE_LABELS[role]}: {userEmail}
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-8">{children}</main>
      </div>
    </div>
  );
}
