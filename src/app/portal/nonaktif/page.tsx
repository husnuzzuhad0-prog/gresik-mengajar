import Link from "next/link";
import { ShieldOff, ArrowLeft } from "lucide-react";
import { Card } from "@/components/ui/primitives";

export default function PortalNonaktifPage() {
  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4 py-12">
      <Card className="max-w-md w-full p-8 text-center space-y-5 shadow-xl">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50 text-red-600">
          <ShieldOff className="h-9 w-9" />
        </div>
        <h1 className="text-2xl font-extrabold text-[#0F294A]">
          Akses Internal Dinonaktifkan
        </h1>
        <p className="text-sm text-slate-600 leading-relaxed">
          Status keanggotaan relawan atau akun Anda saat ini sedang nonaktif /
          dibatasi. ID Relawan dan riwayat partisipasi Anda tetap tersimpan aman.
          Silakan hubungi Pengurus Gresik Mengajar untuk informasi pengaktifan
          kembali.
        </p>
        <Link
          href="/"
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0F294A] px-5 py-3 text-sm font-bold text-white hover:bg-[#1E88E5]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Kembali ke Beranda</span>
        </Link>
      </Card>
    </div>
  );
}
