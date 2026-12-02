"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  Menu,
  X,
  Search,
  UserCheck,
  Loader2,
  ArrowRight,
} from "lucide-react";
import type { WebsiteSettings } from "@/types/database";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { label: "Beranda", href: "/" },
  { label: "Profil Kami", href: "/profil" },
  { label: "Program", href: "/program" },
  { label: "Berita & Artikel", href: "/berita" },
  { label: "Dokumentasi", href: "/dokumentasi" },
  { label: "Relawan", href: "/relawan" },
  { label: "Direktori Relawan", href: "/direktori-relawan" },
  { label: "Kemitraan", href: "/kemitraan" },
  { label: "Download APK", href: "/download-apk" },
  { label: "Kontak Kami", href: "/kontak" },
];

interface SearchResult {
  type: "program" | "news" | "gallery";
  title: string;
  subtitle: string;
  href: string;
}

export function Navbar({ settings }: { settings: WebsiteSettings }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setSearchOpen(false);
  }, [pathname]);

  useEffect(() => {
    const timer = setTimeout(async () => {
      if (searchQuery.trim().length < 2) {
        setSearchResults([]);
        return;
      }
      setSearching(true);
      try {
        const res = await fetch(
          `/api/search?q=${encodeURIComponent(searchQuery.trim())}`
        );
        if (res.ok) {
          const json = await res.json();
          setSearchResults(json.results || []);
        }
      } catch {
        setSearchResults([]);
      } finally {
        setSearching(false);
      }
    }, 280);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  return (
    <>
      <header
        className={cn(
          "sticky top-0 z-40 w-full transition-all duration-300",
          scrolled
            ? "bg-white/95 backdrop-blur-md shadow-sm border-b border-slate-200/80"
            : "bg-white border-b border-slate-100"
        )}
      >
        <div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          {/* Logo & Brand */}
          <Link href="/" className="flex items-center gap-3 group shrink-0">
            {settings.logo_url ? (
              <img
                src={settings.logo_url}
                alt={settings.site_name}
                className="h-10 w-10 rounded-xl object-contain"
              />
            ) : (
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#0F294A] to-[#1E88E5] text-white shadow-sm group-hover:scale-105 transition-transform">
                <BookOpen className="h-5 w-5" />
              </div>
            )}
            <div className="leading-tight">
              <span className="block text-base font-extrabold tracking-tight text-[#0F294A]">
                {settings.site_name}
              </span>
              <span className="hidden sm:block text-[11px] font-medium text-slate-500">
                Kabupaten Gresik, Jawa Timur
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav
            aria-label="Navigasi Utama"
            className="hidden xl:flex items-center gap-1"
          >
            {NAV_ITEMS.map((item) => {
              const isActive =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "px-3 py-2 rounded-lg text-sm font-semibold transition-colors",
                    isActive
                      ? "bg-[#0F294A]/5 text-[#1E88E5]"
                      : "text-slate-700 hover:text-[#0F294A] hover:bg-slate-50"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Pencarian Global"
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-slate-50/70 text-slate-600 hover:bg-slate-100 hover:text-[#0F294A] transition-colors cursor-pointer"
            >
              <Search className="h-4 w-4" />
            </button>

            <Link
              href="/login"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-xl bg-[#0F294A] px-3.5 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-[#1E88E5] transition-colors"
            >
              <span>LOGIN RELAWAN</span>
            </Link>

            <Link
              href="/relawan"
              className="hidden md:inline-flex items-center gap-1.5 rounded-xl bg-[#F97316] px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-[#ea660a] transition-colors"
            >
              <UserCheck className="h-4 w-4" />
              <span>Daftar</span>
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label={mobileOpen ? "Tutup menu" : "Buka menu"}
              className="xl:hidden inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              {mobileOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileOpen && (
          <div className="xl:hidden border-t border-slate-100 bg-white px-4 py-4 shadow-lg">
            <nav className="grid grid-cols-1 gap-1">
              {NAV_ITEMS.map((item) => {
                const isActive =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors",
                      isActive
                        ? "bg-[#0F294A] text-white"
                        : "text-slate-700 hover:bg-slate-50"
                    )}
                  >
                    {item.label}
                  </Link>
                );
              })}
              <Link
                href="/login"
                className="mt-2 flex items-center justify-center gap-2 rounded-xl bg-[#0F294A] px-4 py-3 text-sm font-semibold text-white"
              >
                <span>LOGIN RELAWAN</span>
              </Link>
              <Link
                href="/relawan"
                className="mt-1.5 flex items-center justify-center gap-2 rounded-xl bg-[#F97316] px-4 py-3 text-sm font-semibold text-white"
              >
                <UserCheck className="h-4 w-4" />
                <span>Bergabung Menjadi Relawan</span>
              </Link>
            </nav>
          </div>
        )}
      </header>

      {/* Global Search Modal */}
      {searchOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-slate-900/60 backdrop-blur-xs p-4 pt-20"
          onClick={() => setSearchOpen(false)}
        >
          <div
            className="w-full max-w-xl rounded-2xl bg-white shadow-2xl border border-slate-200 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 border-b border-slate-100 px-4 py-3.5">
              <Search className="h-5 w-5 text-slate-400" />
              <input
                type="text"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari program, berita, atau dokumentasi..."
                className="flex-1 bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400"
              />
              {searching && (
                <Loader2 className="h-4 w-4 animate-spin text-[#1E88E5]" />
              )}
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="max-h-80 overflow-y-auto p-2">
              {searchQuery.trim().length < 2 ? (
                <p className="py-8 text-center text-sm text-slate-500">
                  Ketik minimal 2 huruf untuk mencari konten Gresik Mengajar.
                </p>
              ) : searchResults.length === 0 && !searching ? (
                <p className="py-8 text-center text-sm text-slate-500">
                  Tidak ditemukan hasil untuk &ldquo;{searchQuery}&rdquo;.
                </p>
              ) : (
                <div className="divide-y divide-slate-100">
                  {searchResults.map((res, idx) => (
                    <Link
                      key={idx}
                      href={res.href}
                      onClick={() => setSearchOpen(false)}
                      className="flex items-center justify-between gap-3 rounded-xl px-3 py-3 hover:bg-slate-50 transition-colors"
                    >
                      <div>
                        <span className="inline-block rounded-md bg-sky-50 px-2 py-0.5 text-[10px] font-bold uppercase text-[#1E88E5] mb-1">
                          {res.type === "program"
                            ? "Program"
                            : res.type === "news"
                            ? "Berita"
                            : "Dokumentasi"}
                        </span>
                        <h4 className="text-sm font-semibold text-[#0F294A]">
                          {res.title}
                        </h4>
                        <p className="text-xs text-slate-500 line-clamp-1">
                          {res.subtitle}
                        </p>
                      </div>
                      <ArrowRight className="h-4 w-4 text-slate-400 shrink-0" />
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
