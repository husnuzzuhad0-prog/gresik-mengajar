import { createClient } from "@/lib/supabase/server";
import { ProfileManager } from "@/components/admin/ProfileManager";
import type { OrganizationalMember, OrgProfile } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function AdminProfilPage() {
  const supabase = await createClient();
  const [{ data: profile }, { data: members }] = await Promise.all([
    supabase.from("profiles").select("*").limit(1).maybeSingle(),
    supabase
      .from("organizational_members")
      .select("*")
      .order("display_order", { ascending: true }),
  ]);

  return (
    <ProfileManager
      initialProfile={(profile as OrgProfile) || null}
      initialMembers={(members as OrganizationalMember[]) || []}
    />
  );
}
