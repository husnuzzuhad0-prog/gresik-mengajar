import { redirect } from "next/navigation";
import { getDomsSession } from "@/lib/doms-auth";
import { createServiceClient } from "@/lib/supabase/admin";
import { PengurusDashboardClient } from "@/components/portal/PengurusDashboardClient";
import { ScheduleAndWorkPlanHistory } from "@/components/portal/ScheduleAndWorkPlanHistory";
import type {
  ActivitySchedule,
  AnnouncementItem,
  Division,
  VolunteerProfile,
  WorkPlan,
} from "@/types/database";

export const dynamic = "force-dynamic";

export default async function DashboardPengurusPage() {
  const session = await getDomsSession();
  if (!session.user || !session.account) redirect("/login");

  if (
    session.account.active_role !== "pengurus" &&
    session.account.active_role !== "super_admin"
  ) {
    redirect("/portal/relawan");
  }

  const admin = createServiceClient();
  const [
    { data: accounts },
    { data: volunteers },
    { data: divisions },
    { data: announcements },
    { data: auditLogs },
    { count: totalPrograms },
    { count: upcomingSchedules },
    { count: totalWorkPlans },
    { data: allSchedules },
    { data: allWorkPlans },
  ] = await Promise.all([
    admin.from("user_accounts").select("primary_role"),
    admin
      .from("volunteer_profiles")
      .select("*, division:divisions(*)")
      .order("created_at", { ascending: false }),
    admin.from("divisions").select("*").order("name"),
    admin
      .from("announcements")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(10),
    admin
      .from("activity_logs")
      .select("id, actor_email, action, target_table, created_at")
      .order("created_at", { ascending: false })
      .limit(20),
    admin.from("programs").select("*", { count: "exact", head: true }),
    admin
      .from("activity_schedules")
      .select("*", { count: "exact", head: true })
      .gte("event_date", new Date().toISOString().slice(0, 10)),
    admin.from("work_plans").select("*", { count: "exact", head: true }),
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

  const volList = (volunteers as VolunteerProfile[]) || [];
  const accList = accounts || [];

  const stats = {
    totalUsers: accList.length,
    totalPengurus: accList.filter(
      (a) => a.primary_role === "pengurus" || a.primary_role === "super_admin"
    ).length,
    totalKontributor: accList.filter((a) => a.primary_role === "kontributor")
      .length,
    totalRelawan: volList.length,
    pendingVolunteers: volList.filter((v) => v.verification_status === "pending")
      .length,
    activeVolunteers: volList.filter((v) => v.membership_status === "active")
      .length,
    inactiveVolunteers: volList.filter(
      (v) => v.membership_status === "inactive"
    ).length,
    totalPrograms: totalPrograms ?? 0,
    upcomingSchedules: upcomingSchedules ?? 0,
    totalWorkPlans: totalWorkPlans ?? 0,
  };

  return (
    <div className="space-y-8">
      <PengurusDashboardClient
        stats={stats}
        initialVolunteers={volList}
        divisions={(divisions as Division[]) || []}
        initialAnnouncements={(announcements as AnnouncementItem[]) || []}
        auditLogs={auditLogs || []}
      />
      <ScheduleAndWorkPlanHistory
        schedules={(allSchedules as ActivitySchedule[]) || []}
        workPlans={(allWorkPlans as WorkPlan[]) || []}
      />
    </div>
  );
}
