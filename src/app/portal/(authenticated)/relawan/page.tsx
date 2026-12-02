import Link from "next/link";
import { redirect } from "next/navigation";
import {
  Award,
  Bell,
  Calendar,
  FolderKanban,
  Megaphone,
  MessageSquare,
} from "lucide-react";
import { getDomsSession } from "@/lib/doms-auth";
import { createServiceClient } from "@/lib/supabase/admin";
import { Badge, Card } from "@/components/ui/primitives";
import { formatDateIndo } from "@/lib/utils";
import { ScheduleAndWorkPlanHistory } from "@/components/portal/ScheduleAndWorkPlanHistory";
import { VolunteerTestimonialBox } from "@/components/portal/VolunteerTestimonialBox";
import type {
  ActivitySchedule,
  AnnouncementItem,
  ContributionHistory,
  NotificationItem,
  WorkPlan,
} from "@/types/database";

export const dynamic = "force-dynamic";

export default async function DashboardRelawanPage() {
  const session = await getDomsSession();
  if (!session.user || !session.account) redirect("/login");

  const admin = createServiceClient();
  const userId = session.account.id;
  const vol = session.volunteer;

  const [
    { data: myPrograms },
    { data: schedules },
    { data: announcements },
    { data: contributions },
    { data: notifications },
    { data: allSchedules },
    { data: workPlans },
  ] = await Promise.all([
    admin
      .from("program_participants")
      .select("*, program:programs(id, name, slug, status)")
      .eq("user_id", userId),
    admin
      .from("activity_schedules")
      .select("*")
      .gte("event_date", new Date().toISOString().slice(0, 10))
      .order("event_date", { ascending: true })
      .limit(4),
    admin
      .from("announcements")
      .select("*")
      .in("target_role", ["all", "relawan"])
      .order("is_pinned", { ascending: false })
      .order("created_at", { ascending: false })
      .limit(3),
    admin
      .from("contribution_histories")
      .select("*")
      .eq("user_id", userId)
      .order("activity_date", { ascending: false })
      .limit(5),
    admin
      .from("notifications")
      .select("*")
      .or(`user_id.eq.${userId},user_id.is.null`)
      .order("created_at", { ascending: false })
      .limit(5),
    admin
      .from("activity_schedules")
      .select("*")
      .order("event_date", { ascending: false })
      .limit(10),
    admin
      .from("work_plans")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(10),
  ]);

  return (
    <div className="space-y-8">
      {/* Kartu Identitas Relawan */}
      <Card className="p-6 sm:p-8 bg-gradient-to-r from-[#0F294A] to-[#1E88E5] text-white border-none">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
          <div className="h-20 w-20 rounded-2xl overflow-hidden bg-white/15 border-2 border-white/30 flex items-center justify-center shrink-0">
            {vol?.photo_url ? (
              <img
                src={vol.photo_url}
                alt={vol.full_name}
                className="h-full w-full object-cover"
              />
            ) : (
              <span className="text-3xl font-extrabold">
                {(vol?.full_name || session.account.full_name).charAt(0)}
              </span>
            )}
          </div>
          <div className="space-y-1.5 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-[#F97316] px-3 py-0.5 text-xs font-extrabold">
                {vol?.volunteer_code || "ID Belum Terbit"}
              </span>
              <span className="rounded-full bg-emerald-500/20 border border-emerald-300/40 px-3 py-0.5 text-xs font-bold text-emerald-100">
                {vol?.membership_status === "active"
                  ? "Relawan Aktif"
                  : "Pengelola"}
              </span>
            </div>
            <h1 className="text-2xl font-extrabold">
              {vol?.full_name || session.account.full_name}
            </h1>
            <p className="text-xs sm:text-sm text-sky-100">
              {vol?.institution || "Komunitas Gresik Mengajar"} &bull; Divisi:{" "}
              {vol?.division?.name || vol?.preferred_division || "Umum"} &bull;
              Bergabung: {formatDateIndo(vol?.joined_at || session.account.created_at)}
            </p>
          </div>
          <Link
            href="/portal/ruang-relawan"
            className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs font-bold text-[#0F294A] hover:bg-sky-50 transition shrink-0"
          >
            <MessageSquare className="h-4 w-4 text-[#F97316]" />
            <span>Buka Ruang Relawan</span>
          </Link>
        </div>
      </Card>

      {/* Ringkasan Cepat */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card className="p-5 flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-50 text-[#1E88E5]">
            <FolderKanban className="h-6 w-6" />
          </div>
          <div>
            <div className="text-xs font-bold uppercase text-slate-400">
              Program Diikuti
            </div>
            <div className="text-2xl font-extrabold text-[#0F294A]">
              {myPrograms?.length || 0}
            </div>
          </div>
        </Card>
        <Card className="p-5 flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-50 text-[#F97316]">
            <Calendar className="h-6 w-6" />
          </div>
          <div>
            <div className="text-xs font-bold uppercase text-slate-400">
              Agenda Mendatang
            </div>
            <div className="text-2xl font-extrabold text-[#0F294A]">
              {schedules?.length || 0}
            </div>
          </div>
        </Card>
        <Card className="p-5 flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
            <Award className="h-6 w-6" />
          </div>
          <div>
            <div className="text-xs font-bold uppercase text-slate-400">
              Riwayat Kontribusi
            </div>
            <div className="text-2xl font-extrabold text-[#0F294A]">
              {contributions?.length || 0}
            </div>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Pengumuman Terbaru */}
        <Card className="p-6 space-y-4">
          <h2 className="flex items-center gap-2 text-base font-extrabold text-[#0F294A]">
            <Megaphone className="h-5 w-5 text-[#F97316]" />
            <span>Pengumuman Terbaru</span>
          </h2>
          {!announcements || announcements.length === 0 ? (
            <p className="text-sm text-slate-500">Belum ada pengumuman.</p>
          ) : (
            <div className="space-y-3">
              {(announcements as AnnouncementItem[]).map((a) => (
                <div
                  key={a.id}
                  className="rounded-xl bg-slate-50 border border-slate-200 p-4"
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <h3 className="font-bold text-sm text-[#0F294A]">
                      {a.title}
                    </h3>
                    {a.is_pinned && <Badge variant="orange">Penting</Badge>}
                  </div>
                  <p className="text-xs text-slate-600">{a.content}</p>
                  <div className="mt-2 text-[11px] text-slate-400">
                    {a.author_name} &bull; {formatDateIndo(a.created_at)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Agenda Mendatang */}
        <Card className="p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-base font-extrabold text-[#0F294A]">
              <Calendar className="h-5 w-5 text-[#1E88E5]" />
              <span>Agenda Kegiatan Mendatang</span>
            </h2>
            <Link
              href="/portal/jadwal"
              className="text-xs font-bold text-[#1E88E5] hover:underline"
            >
              Semua Jadwal
            </Link>
          </div>
          {!schedules || schedules.length === 0 ? (
            <p className="text-sm text-slate-500">Belum ada agenda mendatang.</p>
          ) : (
            <div className="space-y-3">
              {(schedules as ActivitySchedule[]).map((s) => (
                <div
                  key={s.id}
                  className="rounded-xl border border-slate-200 p-4 flex items-center justify-between gap-3"
                >
                  <div>
                    <div className="text-xs font-bold text-[#1E88E5]">
                      {formatDateIndo(s.event_date)} ({s.start_time} –{" "}
                      {s.end_time})
                    </div>
                    <h3 className="font-bold text-sm text-[#0F294A]">
                      {s.title}
                    </h3>
                    <p className="text-xs text-slate-500">{s.location}</p>
                  </div>
                  <Link
                    href="/portal/jadwal"
                    className="rounded-lg bg-sky-50 px-3 py-1.5 text-xs font-bold text-[#1E88E5]"
                  >
                    Detail
                  </Link>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* Notifikasi & Riwayat Kontribusi */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card className="p-6 space-y-3">
          <h2 className="flex items-center gap-2 text-base font-extrabold text-[#0F294A]">
            <Bell className="h-5 w-5 text-[#1E88E5]" />
            <span>Notifikasi Terbaru</span>
          </h2>
          {!notifications || notifications.length === 0 ? (
            <p className="text-sm text-slate-500">Tidak ada notifikasi.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {(notifications as NotificationItem[]).map((n) => (
                <div key={n.id} className="py-2.5 text-xs">
                  <div className="font-bold text-[#0F294A]">{n.title}</div>
                  <div className="text-slate-600">{n.message}</div>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card className="p-6 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-base font-extrabold text-[#0F294A]">
              <Award className="h-5 w-5 text-emerald-600" />
              <span>Riwayat Kontribusi</span>
            </h2>
            <Link
              href="/portal/partisipasi"
              className="text-xs font-bold text-[#1E88E5] hover:underline"
            >
              Sertifikat &rarr;
            </Link>
          </div>
          {!contributions || contributions.length === 0 ? (
            <p className="text-sm text-slate-500">
              Belum ada riwayat kontribusi tercatat.
            </p>
          ) : (
            <div className="divide-y divide-slate-100">
              {(contributions as ContributionHistory[]).map((c) => (
                <div
                  key={c.id}
                  className="py-2.5 flex items-center justify-between text-xs"
                >
                  <div>
                    <div className="font-bold text-[#0F294A]">
                      {c.activity_name}
                    </div>
                    <div className="text-slate-500">
                      {c.role_position} &bull; {formatDateIndo(c.activity_date)}
                    </div>
                  </div>
                  <Badge variant="green">{c.service_hours} Jam</Badge>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* Histori Jadwal Kegiatan & Rencana Kerja */}
      <ScheduleAndWorkPlanHistory
        schedules={(allSchedules as ActivitySchedule[]) || []}
        workPlans={(workPlans as WorkPlan[]) || []}
      />

      {/* Testimoni Relawan */}
      <VolunteerTestimonialBox />
    </div>
  );
}
