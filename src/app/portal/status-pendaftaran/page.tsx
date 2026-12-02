import Link from "next/link";
import { redirect } from "next/navigation";
import { Clock, XCircle, CheckCircle2, ArrowLeft } from "lucide-react";
import { getDomsSession } from "@/lib/doms-auth";
import { Badge, Card } from "@/components/ui/primitives";
import { formatDateIndo } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function StatusPendaftaranPage() {
  const session = await getDomsSession();
  if (!session.user || !session.account) {
    redirect("/login");
  }

  const vol = session.volunteer;
  if (
    vol?.verification_status === "approved" &&
    vol?.membership_status === "active"
  ) {
    redirect("/portal/relawan");
  }

  const isRejected = vol?.verification_status === "rejected";

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4 py-12">
      <Card className="max-w-lg w-full p-8 text-center space-y-5 shadow-xl">
        <div
          className={`mx-auto flex h-16 w-16 items-center justify-center rounded-2xl ${
            isRejected
              ? "bg-red-50 text-red-600"
              : "bg-amber-50 text-amber-600"
          }`}
        >
          {isRejected ? (
            <XCircle className="h-9 w-9" />
          ) : (
            <Clock className="h-9 w-9" />
          )}
        </div>

        <div>
          <Badge variant={isRejected ? "default" : "orange"} className="mb-2">
            {isRejected ? "PENDAFTARAN DITOLAK" : "MENUNGGU VERIFIKASI"}
          </Badge>
          <h1 className="text-2xl font-extrabold text-[#0F294A]">
            Status Pendaftaran Relawan
          </h1>
          <p className="mt-2 text-sm text-slate-600 leading-relaxed">
            Halo <strong>{vol?.full_name || session.account.full_name}</strong>,
            {isRejected
              ? " pendaftaran relawan Anda belum dapat disetujui oleh pengurus."
              : " data pendaftaran dan dokumen Anda telah kami terima dan sedang dalam proses verifikasi oleh Pengurus Gresik Mengajar."}
          </p>
        </div>

        <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 text-left text-xs space-y-2">
          <div>
            <span className="font-bold text-slate-500">Username Akun:</span>{" "}
            <span className="font-semibold text-[#0F294A]">
              {session.account.username}
            </span>
          </div>
          <div>
            <span className="font-bold text-slate-500">Email:</span>{" "}
            <span>{session.account.email}</span>
          </div>
          {vol?.created_at && (
            <div>
              <span className="font-bold text-slate-500">Tanggal Daftar:</span>{" "}
              <span>{formatDateIndo(vol.created_at)}</span>
            </div>
          )}
          {vol?.admin_notes && (
            <div className="pt-2 border-t border-slate-200">
              <span className="font-bold text-slate-500">Catatan Pengurus:</span>
              <p className="mt-1 text-slate-700">{vol.admin_notes}</p>
            </div>
          )}
        </div>

        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <Link
            href="/"
            className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Kembali ke Beranda</span>
          </Link>
          <Link
            href="/direktori-relawan"
            className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-[#0F294A] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#1E88E5]"
          >
            <CheckCircle2 className="h-4 w-4" />
            <span>Lihat Direktori Relawan</span>
          </Link>
        </div>
      </Card>
    </div>
  );
}
