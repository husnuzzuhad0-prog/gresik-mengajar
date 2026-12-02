import { createServiceClient } from "@/lib/supabase/admin";
import { VolunteerManager } from "@/components/admin/VolunteerManager";
import type { Division, VolunteerProfile } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function AdminRelawanPage() {
  const admin = createServiceClient();
  const [{ data: volunteers }, { data: divisions }] = await Promise.all([
    admin
      .from("volunteer_profiles")
      .select("*, division:divisions(*)")
      .order("created_at", { ascending: false }),
    admin.from("divisions").select("*").order("name"),
  ]);

  return (
    <VolunteerManager
      initialVolunteers={(volunteers as VolunteerProfile[]) || []}
      divisions={(divisions as Division[]) || []}
    />
  );
}
