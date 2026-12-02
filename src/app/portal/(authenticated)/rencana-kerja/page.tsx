import { getDomsSession } from "@/lib/doms-auth";
import { createServiceClient } from "@/lib/supabase/admin";
import { WorkPlanClient } from "@/components/portal/WorkPlanClient";
import type { Division, WorkPlan } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function PortalRencanaKerjaPage() {
  const session = await getDomsSession();
  const admin = createServiceClient();

  const [{ data: plans }, { data: divisions }] = await Promise.all([
    admin.from("work_plans").select("*").order("created_at", { ascending: false }),
    admin.from("divisions").select("*").order("name"),
  ]);

  return (
    <WorkPlanClient
      initialPlans={(plans as WorkPlan[]) || []}
      divisions={(divisions as Division[]) || []}
      activeRole={session.account?.active_role || "relawan"}
    />
  );
}
