import Link from "next/link";
import { Calendar, ClipboardList, Clock } from "lucide-react";
import type { ActivitySchedule, WorkPlan } from "@/types/database";
import { Badge, Card } from "@/components/ui/primitives";
import { formatDateIndo } from "@/lib/utils";

export function getSchedulePhaseLabel(s: ActivitySchedule): {
  label: string;
  variant: "blue" | "orange" | "green" | "default";
} {
  if (s.status === "completed") {
    return { label: "Telah Dilaksanakan", variant: "green" };
  }
  if (s.status === "ongoing") {
    return { label: "Sedang Dilaksanakan", variant: "orange" };
  }
  if (s.status === "cancelled") {
    return { label: "Dibatalkan", variant: "default" };
  }
  const today = new Date().toISOString().slice(0, 10);
  if (s.event_date < today) {
    return { label: "Telah Dilaksanakan", variant: "green" };
  }
  if (s.event_date === today) {
    return { label: "Sedang Dilaksanakan", variant: "orange" };
  }
  return { label: "Akan Dilaksanakan", variant: "blue" };
}

export function getWorkPlanPhaseLabel(w: WorkPlan): {
  label: string;
  variant: "blue" | "orange" | "green" | "default";
} {
  if (w.status === "completed") {
    return { label: "Telah Dilaksanakan", variant: "green" };
  }
  if (w.status === "in_progress") {
    return { label: "Sedang Dilaksanakan", variant: "orange" };
  }
  if (w.status === "postponed") {
    return { label: "Ditunda", variant: "default" };
  }
  return { label: "Akan Dilaksanakan", variant: "blue" };
}

export function ScheduleAndWorkPlanHistory({
  schedules,
  workPlans,
}: {
  schedules: ActivitySchedule[];
  workPlans: WorkPlan[];
}) {
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      {/* Histori Jadwal Kegiatan */}
      <Card className="p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-base font-extrabold text-[#0F294A]">
            <Calendar className="h-5 w-5 text-[#1E88E5]" />
            <span>Histori Jadwal Kegiatan Gresik Mengajar</span>
          </h2>
          <Link
            href="/portal/jadwal"
            className="text-xs font-bold text-[#1E88E5] hover:underline"
          >
            Semua Jadwal &rarr;
          </Link>
        </div>

        {schedules.length === 0 ? (
          <p className="text-sm text-slate-500">
            Belum ada histori jadwal kegiatan.
          </p>
        ) : (
          <div className="divide-y divide-slate-100 max-h-80 overflow-y-auto">
            {schedules.map((s) => {
              const phase = getSchedulePhaseLabel(s);
              return (
                <div key={s.id} className="py-3 flex items-start justify-between gap-3">
                  <div>
                    <div className="font-bold text-sm text-[#0F294A]">
                      {s.title}
                    </div>
                    <div className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                      <Clock className="h-3 w-3" />
                      <span>
                        {formatDateIndo(s.event_date)} ({s.start_time}–
                        {s.end_time}) &bull; {s.location}
                      </span>
                    </div>
                  </div>
                  <Badge variant={phase.variant} className="shrink-0">
                    {phase.label}
                  </Badge>
                </div>
              );
            })}
          </div>
        )}
      </Card>

      {/* Histori Rencana Kerja */}
      <Card className="p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-base font-extrabold text-[#0F294A]">
            <ClipboardList className="h-5 w-5 text-[#F97316]" />
            <span>RENCANA KERJA GRESIK MENGAJAR</span>
          </h2>
          <Link
            href="/portal/rencana-kerja"
            className="text-xs font-bold text-[#1E88E5] hover:underline"
          >
            Konfirmasi &amp; Detail &rarr;
          </Link>
        </div>

        {workPlans.length === 0 ? (
          <p className="text-sm text-slate-500">
            Belum ada rencana kerja tercatat.
          </p>
        ) : (
          <div className="divide-y divide-slate-100 max-h-80 overflow-y-auto">
            {workPlans.map((w) => {
              const phase = getWorkPlanPhaseLabel(w);
              return (
                <div key={w.id} className="py-3 flex items-start justify-between gap-3">
                  <div>
                    <div className="font-bold text-sm text-[#0F294A]">
                      {w.title}
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      Progres: {w.progress_percent}%{" "}
                      {w.schedule_text ? `• ${w.schedule_text}` : ""}
                    </div>
                  </div>
                  <Badge variant={phase.variant} className="shrink-0">
                    {phase.label}
                  </Badge>
                </div>
              );
            })}
          </div>
        )}
      </Card>
    </div>
  );
}
