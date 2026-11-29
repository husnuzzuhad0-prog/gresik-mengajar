export default function Loading() {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4">
      <div className="h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-[#1E88E5]" />
      <p className="text-sm font-semibold text-slate-500">
        Memuat halaman Gresik Mengajar...
      </p>
    </div>
  );
}
