import { createClient } from "@/lib/supabase/server";
import { VolunteerManager } from "@/components/admin/VolunteerManager";
import type { Volunteer } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function AdminRelawanPage() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("volunteers")
    .select("*")
    .order("created_at", { ascending: false });

  return <VolunteerManager initialVolunteers={(data as Volunteer[]) || []} />;
}
