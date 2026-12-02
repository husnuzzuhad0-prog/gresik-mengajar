import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ClipboardList,
  FolderKanban,
  Images,
  Newspaper,
  Share2,
} from "lucide-react";
import { getDomsSession } from "@/lib/doms-auth";
import { createServiceClient } from "@/lib/supabase/admin";
import { Badge, Card } from "@/components/ui/primitives";
import { formatDateIndo } from "@/lib/utils";
import { ScheduleAndWorkPlanHistory } from "@/components/portal/ScheduleAndWorkPlanHistory";
import type { ActivitySchedule, NewsItem, WorkPlan } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function DashboardKontributorPage() {
  const session = await getDomsSession();
  if (!session.user || !session.account) redirect("/login");

  const active = session.account.active_role;
  if (
    active !== "kontributor" &&
    active !== "pengurus" &&
    active !== "super_admin"
  ) {
    redirect("/portal/relawan");
  }

  const admin = createServiceClient();
  const [
    { data: myNews },
    { count: galleryCount },
    { data: workPlans },
    { data: schedules },
  ] = await Promise.all([
    admin
      .from("news")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(5),
    admin.from("galleries").select("*", { count: "exact", head: true }),
    admin
      .from("work_plans")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(10),
    admin
      .from("activity_schedules")
      .select("*")
      .order("event_date", { ascending: false })
      .limit(10),
  ]);

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Badge variant="blue" className="mb-2">
            Role Kontributor
          </Badge>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0F294A]">
            Dashboard Kontributor
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Kelola artikel/berita, dokumentasi kegiatan, media sosial, serta
            usulan program dan rencana kerja.
          </p>
        </div>
      </div>

      {/* Aksi Cepat Kontributor */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Link href="/admin/berita">
          <Card className="p-5 hover:border-[#1E88E5] hover:shadow-md">
            <Newspaper className="h-6 w-6 text-[#1E88E5] mb-3" />
            <div className="font-bold text-sm text-[#0F294A]">
              Kirim Artikel &amp; Berita
            </div>
            <div className="text-xs text-slate-500 mt-1">
              Tulis konten redaksi Gresik Mengajar
            </div>
          </Card>
        </Link>
        <Link href="/admin/dokumentasi">
          <Card className="p-5 hover:border-[#1E88E5] hover:shadow-md">
            <Images className="h-6 w-6 text-emerald-600 mb-3" />
            <div className="font-bold text-sm text-[#0F294A]">
              Kirim Dokumentasi ({galleryCount ?? 0})
            </div>
            <div className="text-xs text-slate-500 mt-1">
              Unggah foto &amp; video kegiatan
            </div>
          </Card>
        </Link>
        <Link href="/portal/rencana-kerja">
          <Card className="p-5 hover:border-[#1E88E5] hover:shadow-md">
            <ClipboardList className="h-6 w-6 text-[#F97316] mb-3" />
            <div className="font-bold text-sm text-[#0F294A]">
              Usulkan Rencana Kerja
            </div>
            <div className="text-xs text-slate-500 mt-1">
              Ajukan ide kegiatan ke Pengurus
            </div>
          </Card>
        </Link>
        <Link href="/admin/smms">
          <Card className="p-5 hover:border-[#1E88E5] hover:shadow-md">
            <Share2 className="h-6 w-6 text-purple-600 mb-3" />
            <div className="font-bold text-sm text-[#0F294A]">
              Social Media Studio
            </div>
            <div className="text-xs text-slate-500 mt-1">
              Ajukan konten TikTok, IG, FB &amp; YT
            </div>
          </Card>
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card className="p-6 space-y-4">
          <h2 className="text-base font-extrabold text-[#0F294A]">
            Berita &amp; Artikel Terbaru
          </h2>
          {!myNews || myNews.length === 0 ? (
            <p className="text-sm text-slate-500">Belum ada berita.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {(myNews as NewsItem[]).map((n) => (
                <div
                  key={n.id}
                  className="py-3 flex items-center justify-between gap-3"
                >
                  <div>
                    <div className="font-bold text-sm text-[#0F294A] line-clamp-1">
                      {n.title}
                    </div>
                    <div className="text-xs text-slate-500">
                      {formatDateIndo(n.created_at)}
                    </div>
                  </div>
                  <Badge variant={n.status === "published" ? "green" : "orange"}>
                    {n.status}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card className="p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold text-[#0F294A]">
              Usulan &amp; Rencana Kerja
            </h2>
            <Link
              href="/portal/program"
              className="inline-flex items-center gap-1 text-xs font-bold text-[#1E88E5]"
            >
              <FolderKanban className="h-3.5 w-3.5" />
              <span>Lihat Program</span>
            </Link>
          </div>
          {!workPlans || workPlans.length === 0 ? (
            <p className="text-sm text-slate-500">Belum ada rencana kerja.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {(workPlans as WorkPlan[]).map((w) => (
                <div
                  key={w.id}
                  className="py-3 flex items-center justify-between gap-3"
                >
                  <div>
                    <div className="font-bold text-sm text-[#0F294A]">
                      {w.title}
                    </div>
                    <div className="text-xs text-slate-500">
                      Progres: {w.progress_percent}%
                    </div>
                  </div>
                  <Badge variant="blue">{w.status}</Badge>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      <ScheduleAndWorkPlanHistory
        schedules={(schedules as ActivitySchedule[]) || []}
        workPlans={(workPlans as WorkPlan[]) || []}
      />
    </div>
  );
}
