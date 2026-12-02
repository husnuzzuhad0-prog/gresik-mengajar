import { redirect } from "next/navigation";
import { getDomsSession } from "@/lib/doms-auth";
import { createServiceClient } from "@/lib/supabase/admin";
import { ParticipationClient } from "@/components/portal/ParticipationClient";
import type {
  Certificate,
  ContributionHistory,
  VolunteerProfile,
} from "@/types/database";

export const dynamic = "force-dynamic";

export default async function PortalPartisipasiPage() {
  const session = await getDomsSession();
  if (!session.user || !session.account) redirect("/login");

  const isPengurus =
    session.account.active_role === "pengurus" ||
    session.account.active_role === "super_admin";
  const admin = createServiceClient();

  const [{ data: contribs }, { data: certs }, { data: vols }] =
    await Promise.all([
      isPengurus
        ? admin
            .from("contribution_histories")
            .select("*")
            .order("activity_date", { ascending: false })
        : admin
            .from("contribution_histories")
            .select("*")
            .eq("user_id", session.account.id)
            .order("activity_date", { ascending: false }),
      isPengurus
        ? admin
            .from("certificates")
            .select("*")
            .order("issued_at", { ascending: false })
        : admin
            .from("certificates")
            .select("*")
            .eq("user_id", session.account.id)
            .order("issued_at", { ascending: false }),
      isPengurus
        ? admin
            .from("volunteer_profiles")
            .select("*")
            .eq("membership_status", "active")
            .order("full_name")
        : Promise.resolve({ data: [] }),
    ]);

  return (
    <ParticipationClient
      initialContributions={(contribs as ContributionHistory[]) || []}
      initialCertificates={(certs as Certificate[]) || []}
      volunteers={(vols as VolunteerProfile[]) || []}
      activeRole={session.account.active_role}
    />
  );
}
