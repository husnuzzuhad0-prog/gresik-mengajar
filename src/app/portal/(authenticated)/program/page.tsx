import { getDomsSession } from "@/lib/doms-auth";
import { createServiceClient } from "@/lib/supabase/admin";
import { PortalProgramClient } from "@/components/portal/PortalProgramClient";
import type { Program } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function PortalProgramPage() {
  const session = await getDomsSession();
  const admin = createServiceClient();

  const [{ data: programs }, { data: myParts }] = await Promise.all([
    admin.from("programs").select("*").order("created_at", { ascending: false }),
    session.account
      ? admin
          .from("program_participants")
          .select("program_id")
          .eq("user_id", session.account.id)
      : Promise.resolve({ data: [] }),
  ]);

  const joinedIds = (myParts || []).map((p) => p.program_id);

  return (
    <PortalProgramClient
      programs={(programs as Program[]) || []}
      joinedProgramIds={joinedIds}
      activeRole={session.account?.active_role || "relawan"}
    />
  );
}
