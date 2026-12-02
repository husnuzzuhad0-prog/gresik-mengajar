"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Award,
  Bell,
  BookOpen,
  Calendar,
  ClipboardList,
  ExternalLink,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  RefreshCw,
  ShieldCheck,
  User,
  X,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";
import type { DomsRole } from "@/types/database";

const ROLE_LABELS: Record<DomsRole, string> = {
  super_admin: "Super Admin",
  pengurus: "Pengurus",
  kontributor: "Kontributor",
  relawan: "Relawan",
};

export function PortalShell({
  fullName,
  email,
  primaryRole,
  activeRole,
  volunteerCode,
  unreadNotifications,
  children,
}: {
  fullName: string;
  email: string;
  primaryRole: DomsRole;
  activeRole: DomsRole;
  volunteerCode?: string | null;
  unreadNotifications: number;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const canSwitchRole = primaryRole !== "relawan";

  const dashboardHref =
    activeRole === "pengurus" || activeRole === "super_admin"
      ? "/portal/pengurus"
      : activeRole === "kontributor"
      ? "/portal/kontributor"
      : "/portal/relawan";

  const navItems = [
    {
      label: `Dashboard ${ROLE_LABELS[activeRole]}`,
      href: dashboardHref,
      icon: LayoutDashboard,
    },
    {
      label: "Program Gresik Mengajar",
      href: "/portal/program",
      icon: FolderKanban,
    },
    {
      label: "Jadwal Kegiatan",
      href: "/portal/jadwal",
      icon: Calendar,
    },
    {
      label: "Rencana Kerja",
      href: "/portal/rencana-kerja",
      icon: ClipboardList,
    },
    {
      label: "Ruang Relawan (Chat)",
      href: "/portal/ruang-relawan",
      icon: MessageSquare,
    },
    {
      label: "Partisipasi & Sertifikat",
      href: "/portal/partisipasi",
      icon: Award,
    },
    ...(canSwitchRole
      ? [
          {
            label: "Akun Saya → Pengaturan Role",
            href: "/portal/akun/role",
            icon: RefreshCw,
          },
        ]
      : []),
  ];

  const handleLogout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    window.location.href = "/login";
  };

  return (
    <div className="min-h-screen flex bg-slate-50">
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 w-72 bg-[#0F294A] text-white flex flex-col transition-transform duration-300 lg:static lg:translate-x-0",
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex h-16 items-center justify-between px-5 border-b border-white/10">
          <Link href={dashboardHref} className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#1E88E5]">
              <BookOpen className="h-5 w-5" />
            </div>
            <div className="leading-tight">
              <span className="block text-sm font-extrabold">
                GRESIK MENGAJAR
              </span>
              <span className="block text-[10px] text-sky-300">
                Portal {ROLE_LABELS[activeRole]}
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
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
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

          {(activeRole === "super_admin" ||
            activeRole === "pengurus" ||
            activeRole === "kontributor") && (
            <Link
              href="/admin"
              className="mt-3 flex items-center gap-3 rounded-xl bg-white/10 px-3.5 py-2.5 text-xs font-bold text-sky-200 hover:bg-white/20 transition"
            >
              <ShieldCheck className="h-4 w-4 shrink-0 text-[#F97316]" />
              <span>Buka CMS Website (/admin)</span>
            </Link>
          )}
        </nav>

        <div className="p-4 border-t border-white/10 space-y-3">
          <div className="rounded-xl bg-white/5 px-3.5 py-3 space-y-1">
            <div className="flex items-center gap-2 text-xs font-bold text-white truncate">
              <User className="h-3.5 w-3.5 text-[#F97316] shrink-0" />
              <span className="truncate">{fullName}</span>
            </div>
            <div className="text-[11px] text-sky-300 truncate">{email}</div>
            {volunteerCode && (
              <div className="inline-block rounded-full bg-[#1E88E5]/30 px-2.5 py-0.5 text-[10px] font-bold text-white">
                ID: {volunteerCode}
              </div>
            )}
          </div>

          <Link
            href="/"
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-white/10 px-3 py-2 text-xs font-semibold text-white hover:bg-white/20 transition"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            <span>Website Utama</span>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-red-500/90 px-3 py-2 text-xs font-bold text-white hover:bg-red-600 transition cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Keluar</span>
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-8">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden rounded-xl border border-slate-200 p-2 text-slate-600 cursor-pointer"
          >
            <Menu className="h-5 w-5" />
          </button>

          <div className="hidden sm:flex items-center gap-2 text-xs font-semibold text-slate-500">
            <span>Role Aktif:</span>
            <span className="rounded-full bg-sky-50 border border-sky-200 px-3 py-1 font-bold text-[#0F294A]">
              {ROLE_LABELS[activeRole]}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/portal/relawan"
              className="relative rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"
              title="Notifikasi"
            >
              <Bell className="h-4 w-4" />
              {unreadNotifications > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#F97316] text-[10px] font-bold text-white">
                  {unreadNotifications}
                </span>
              )}
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-8">{children}</main>
      </div>
    </div>
  );
}
