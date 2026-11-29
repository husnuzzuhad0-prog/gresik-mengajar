import { createClient } from "@/lib/supabase/server";
import { ProgramManager } from "@/components/admin/ProgramManager";
import type { Program } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function AdminProgramPage() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("programs")
    .select("*")
    .order("created_at", { ascending: false });

  return <ProgramManager initialPrograms={(data as Program[]) || []} />;
}
