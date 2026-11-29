import Link from "next/link";
import { ArrowLeft, BookOpen } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 px-4 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#0F294A] text-white mb-6 shadow-md">
        <BookOpen className="h-8 w-8" />
      </div>
      <span className="text-sm font-extrabold tracking-widest uppercase text-[#F97316]">
        Error 404
      </span>
      <h1 className="mt-2 text-3xl sm:text-4xl font-extrabold text-[#0F294A]">
        Halaman Tidak Ditemukan
      </h1>
      <p className="mt-3 max-w-md text-slate-600">
        Maaf, halaman yang Anda cari mungkin telah dipindahkan, dihapus, atau
        alamat URL tidak sesuai.
      </p>
      <Link
        href="/"
        className="mt-8 inline-flex items-center gap-2 rounded-xl bg-[#0F294A] px-6 py-3 text-sm font-bold text-white hover:bg-[#1E88E5] transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Kembali ke Beranda</span>
      </Link>
    </div>
  );
}
