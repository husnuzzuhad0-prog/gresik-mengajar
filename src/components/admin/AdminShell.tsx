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
  Users,
  X,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

const ADMIN_NAV = [
  { label: "Dashboard Utama", href: "/admin", icon: LayoutDashboard },
  { label: "Manajemen Berita", href: "/admin/berita", icon: Newspaper },
  { label: "Manajemen Program", href: "/admin/program", icon: FolderKanban },
  { label: "Manajemen Dokumentasi", href: "/admin/dokumentasi", icon: Images },
  { label: "Testimoni Relawan", href: "/admin/testimoni", icon: MessageSquareQuote },
  { label: "Profil & Pengurus", href: "/admin/profil", icon: Building2 },
  { label: "Manajemen Relawan", href: "/admin/relawan", icon: Users },
  { label: "Manajemen Kemitraan", href: "/admin/kemitraan", icon: Handshake },
  { label: "Pesan Masuk", href: "/admin/pesan", icon: Mail },
  { label: "Pengaturan Website", href: "/admin/pengaturan", icon: Settings },
];

export function AdminShell({
  userEmail,
  children,
}: {
  userEmail: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    window.location.href = "/admin/login";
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
                CMS Administrator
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
          {ADMIN_NAV.map((item) => {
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
              Super Admin
            </div>
            <div className="text-xs font-medium text-white truncate">
              {userEmail}
            </div>
          </div>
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
          <div className="text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-full px-3 py-1">
            Terautentikasi: {userEmail}
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-8">{children}</main>
      </div>
    </div>
  );
}
