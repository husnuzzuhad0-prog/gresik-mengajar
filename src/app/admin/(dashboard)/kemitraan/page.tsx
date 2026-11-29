import { createClient } from "@/lib/supabase/server";
import { PartnershipManager } from "@/components/admin/PartnershipManager";
import type { Partnership } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function AdminKemitraanPage() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("partnerships")
    .select("*")
    .order("created_at", { ascending: false });

  return (
    <PartnershipManager initialPartnerships={(data as Partnership[]) || []} />
  );
}
