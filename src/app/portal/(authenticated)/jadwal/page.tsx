import { getDomsSession } from "@/lib/doms-auth";
import { createServiceClient } from "@/lib/supabase/admin";
import { PortalScheduleClient } from "@/components/portal/PortalScheduleClient";
import type { ActivitySchedule, Program } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function PortalJadwalPage() {
  const session = await getDomsSession();
  const admin = createServiceClient();

  const [{ data: schedules }, { data: programs }, { data: attRows }] =
    await Promise.all([
      admin
        .from("activity_schedules")
        .select("*")
        .order("event_date", { ascending: true }),
      admin.from("programs").select("*").order("name"),
      session.account
        ? admin
            .from("volunteer_attendance")
            .select("schedule_id, confirmation_status")
            .eq("user_id", session.account.id)
        : Promise.resolve({ data: [] }),
    ]);

  const confirmations: Record<string, string> = {};
  (attRows || []).forEach((r) => {
    confirmations[r.schedule_id] = r.confirmation_status;
  });

  return (
    <PortalScheduleClient
      initialSchedules={(schedules as ActivitySchedule[]) || []}
      programs={(programs as Program[]) || []}
      myConfirmations={confirmations}
      activeRole={session.account?.active_role || "relawan"}
    />
  );
}
