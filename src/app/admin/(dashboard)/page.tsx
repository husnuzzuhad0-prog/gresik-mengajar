import Link from "next/link";
import {
  Database,
  Download,
  FolderKanban,
  Handshake,
  Images,
  Mail,
  Newspaper,
  Users,
} from "lucide-react";
import { createClient, getAuthenticatedStaff } from "@/lib/supabase/server";
import { Card } from "@/components/ui/primitives";
import type { StaffRole } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const auth = await getAuthenticatedStaff();
  const role: StaffRole = auth.role || "kontributor";
  const supabase = await createClient();

  const [
    { count: newsCount },
    { count: programsCount },
    { count: volunteersCount },
    { count: pendingVolunteersCount },
    { count: galleryCount },
    { count: partnersCount },
    { count: unreadMessagesCount },
  ] = await Promise.all([
    supabase.from("news").select("*", { count: "exact", head: true }),
    supabase.from("programs").select("*", { count: "exact", head: true }),
    supabase.from("volunteer_profiles").select("*", { count: "exact", head: true }),
    supabase
      .from("volunteer_profiles")
      .select("*", { count: "exact", head: true })
      .eq("verification_status", "pending"),
    supabase.from("galleries").select("*", { count: "exact", head: true }),
    supabase.from("partnerships").select("*", { count: "exact", head: true }),
    supabase
      .from("contact_messages")
      .select("*", { count: "exact", head: true })
      .eq("status", "unread"),
  ]);

  const allCards = [
    {
      label: "Total Berita & Artikel",
      value: newsCount ?? 0,
      href: "/admin/berita",
      icon: Newspaper,
      color: "bg-sky-50 text-[#1E88E5]",
      roles: ["super_admin", "kontributor"] as StaffRole[],
    },
    {
      label: "Item Dokumentasi",
      value: galleryCount ?? 0,
      href: "/admin/dokumentasi",
      icon: Images,
      color: "bg-emerald-50 text-emerald-600",
      roles: ["super_admin", "kontributor"] as StaffRole[],
    },
    {
      label: "Total Program",
      value: programsCount ?? 0,
      href: "/admin/program",
      icon: FolderKanban,
      color: "bg-indigo-50 text-indigo-600",
      roles: ["super_admin", "pengurus"] as StaffRole[],
    },
    {
      label: "Data Kemitraan",
      value: partnersCount ?? 0,
      href: "/admin/kemitraan",
      icon: Handshake,
      color: "bg-purple-50 text-purple-600",
      roles: ["super_admin", "pengurus"] as StaffRole[],
    },
    {
      label: `Pendaftar Relawan (${pendingVolunteersCount ?? 0} Pending)`,
      value: volunteersCount ?? 0,
      href: "/admin/relawan",
      icon: Users,
      color: "bg-orange-50 text-[#F97316]",
      roles: ["super_admin", "pengurus"] as StaffRole[],
    },
    {
      label: "Pesan Belum Dibaca",
      value: unreadMessagesCount ?? 0,
      href: "/admin/pesan",
      icon: Mail,
      color: "bg-rose-50 text-rose-600",
      roles: ["super_admin"] as StaffRole[],
    },
  ];

  const cards = allCards.filter((c) => c.roles.includes(role));

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0F294A]">
            Dashboard{" "}
            {role === "super_admin"
              ? "Administrator"
              : role === "kontributor"
              ? "Kontributor"
              : "Pengurus"}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            {role === "super_admin"
              ? "Ringkasan konten, pendaftar relawan, pesan masuk, dan pengelolaan website Gresik Mengajar."
              : role === "kontributor"
              ? "Anda masuk sebagai Kontributor dengan akses Manajemen Berita dan Manajemen Dokumentasi."
              : "Anda masuk sebagai Pengurus dengan akses Manajemen Program dan Manajemen Kemitraan."}
          </p>
        </div>

        {role === "super_admin" && (
          <a
            href="/api/admin/backup"
            className="inline-flex items-center gap-2 rounded-xl bg-[#0F294A] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#1E88E5] transition shrink-0"
          >
            <Download className="h-4 w-4" />
            <span>Backup Database (JSON)</span>
          </a>
        )}
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <Link key={c.label} href={c.href}>
              <Card className="p-6 flex items-center justify-between hover:shadow-md hover:border-[#1E88E5]/40">
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    {c.label}
                  </div>
                  <div className="mt-2 text-3xl font-extrabold text-[#0F294A]">
                    {c.value}
                  </div>
                </div>
                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-2xl ${c.color}`}
                >
                  <Icon className="h-6 w-6" />
                </div>
              </Card>
            </Link>
          );
        })}
      </div>

      {/* Quick Actions */}
      <Card className="p-6 sm:p-8">
        <h2 className="text-lg font-extrabold text-[#0F294A] mb-4">
          Menu yang Dapat Anda Kelola
        </h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {(role === "super_admin" || role === "kontributor") && (
            <>
              <Link
                href="/admin/berita"
                className="rounded-xl border border-slate-200 p-4 hover:bg-sky-50 hover:border-[#1E88E5] transition"
              >
                <div className="font-bold text-sm text-[#0F294A]">
                  + Tulis Berita Baru
                </div>
                <div className="text-xs text-slate-500 mt-1">
                  Editor artikel lengkap &amp; SEO
                </div>
              </Link>
              <Link
                href="/admin/dokumentasi"
                className="rounded-xl border border-slate-200 p-4 hover:bg-sky-50 hover:border-[#1E88E5] transition"
              >
                <div className="font-bold text-sm text-[#0F294A]">
                  + Unggah Dokumentasi
                </div>
                <div className="text-xs text-slate-500 mt-1">
                  Multi-upload foto &amp; album
                </div>
              </Link>
            </>
          )}

          {(role === "super_admin" || role === "pengurus") && (
            <>
              <Link
                href="/admin/relawan"
                className="rounded-xl border border-slate-200 p-4 hover:bg-sky-50 hover:border-[#1E88E5] transition"
              >
                <div className="font-bold text-sm text-[#0F294A]">
                  Verifikasi Relawan ({pendingVolunteersCount ?? 0})
                </div>
                <div className="text-xs text-slate-500 mt-1">
                  Terima / tolak calon relawan
                </div>
              </Link>
              <Link
                href="/admin/program"
                className="rounded-xl border border-slate-200 p-4 hover:bg-sky-50 hover:border-[#1E88E5] transition"
              >
                <div className="font-bold text-sm text-[#0F294A]">
                  + Kelola Program
                </div>
                <div className="text-xs text-slate-500 mt-1">
                  Program pendidikan &amp; jadwal
                </div>
              </Link>
              <Link
                href="/admin/kemitraan"
                className="rounded-xl border border-slate-200 p-4 hover:bg-sky-50 hover:border-[#1E88E5] transition"
              >
                <div className="font-bold text-sm text-[#0F294A]">
                  + Kelola Kemitraan
                </div>
                <div className="text-xs text-slate-500 mt-1">
                  Daftar mitra &amp; pengajuan
                </div>
              </Link>
            </>
          )}

          <Link
            href="/admin/smms"
            className="rounded-xl border border-slate-200 p-4 hover:bg-sky-50 hover:border-[#1E88E5] transition"
          >
            <div className="font-bold text-sm text-[#0F294A]">
              Social Media (SMMS)
            </div>
            <div className="text-xs text-slate-500 mt-1">
              TikTok, IG, FB &amp; YouTube
            </div>
          </Link>

          {role === "super_admin" && (
            <>
              <Link
                href="/admin/testimoni"
                className="rounded-xl border border-slate-200 p-4 hover:bg-sky-50 hover:border-[#1E88E5] transition"
              >
                <div className="font-bold text-sm text-[#0F294A]">
                  + Kelola Testimoni
                </div>
                <div className="text-xs text-slate-500 mt-1">
                  Suara relawan &amp; mitra beranda
                </div>
              </Link>
              <Link
                href="/admin/users"
                className="rounded-xl border border-slate-200 p-4 hover:bg-sky-50 hover:border-[#1E88E5] transition"
              >
                <div className="font-bold text-sm text-[#0F294A]">
                  + Kelola Pengguna &amp; Role
                </div>
                <div className="text-xs text-slate-500 mt-1">
                  Tambah Kontributor &amp; Pengurus
                </div>
              </Link>
              <Link
                href="/admin/pengaturan"
                className="rounded-xl border border-slate-200 p-4 hover:bg-sky-50 hover:border-[#1E88E5] transition"
              >
                <div className="font-bold text-sm text-[#0F294A]">
                  Pengaturan Website
                </div>
                <div className="text-xs text-slate-500 mt-1">
                  Logo, kontak, statistik, &amp; SEO
                </div>
              </Link>
            </>
          )}
        </div>
      </Card>

      <Card className="p-5 bg-sky-50/60 border-sky-200 flex items-center gap-3 text-xs text-[#0F294A]">
        <Database className="h-5 w-5 text-[#1E88E5] shrink-0" />
        <span>
          Seluruh perubahan yang Anda simpan di Dashboard ini langsung tersimpan
          ke database PostgreSQL Supabase dan otomatis diperbarui di halaman
          publik.
        </span>
      </Card>
    </div>
  );
}
