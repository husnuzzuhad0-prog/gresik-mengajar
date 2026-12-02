import { getDomsSession } from "@/lib/doms-auth";
import { createServiceClient } from "@/lib/supabase/admin";
import { WorkPlanClient } from "@/components/portal/WorkPlanClient";
import type { Division, WorkPlan, WorkPlanConfirmation } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function PortalRencanaKerjaPage() {
  const session = await getDomsSession();
  const admin = createServiceClient();

  const [{ data: plans }, { data: divisions }, { data: confRows }] =
    await Promise.all([
      admin
        .from("work_plans")
        .select("*")
        .order("created_at", { ascending: false }),
      admin.from("divisions").select("*").order("name"),
      session.account
        ? admin
            .from("work_plan_confirmations")
            .select("*")
            .eq("user_id", session.account.id)
        : Promise.resolve({ data: [] }),
    ]);

  const myConfirmations: Record<string, WorkPlanConfirmation> = {};
  (confRows || []).forEach((c) => {
    myConfirmations[c.work_plan_id] = c as WorkPlanConfirmation;
  });

  return (
    <WorkPlanClient
      initialPlans={(plans as WorkPlan[]) || []}
      divisions={(divisions as Division[]) || []}
      activeRole={session.account?.active_role || "relawan"}
      myConfirmations={myConfirmations}
    />
  );
}
