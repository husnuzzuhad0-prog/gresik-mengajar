import { redirect } from "next/navigation";
import { ALLOWED_ROLE_SWITCHES, getDomsSession } from "@/lib/doms-auth";
import { RoleSwitchClient } from "@/components/portal/RoleSwitchClient";

export const dynamic = "force-dynamic";

export default async function PengaturanRolePage() {
  const session = await getDomsSession();
  if (!session.user || !session.account) {
    redirect("/login");
  }

  const allowedRoles =
    ALLOWED_ROLE_SWITCHES[session.account.primary_role] || [];

  return (
    <RoleSwitchClient
      primaryRole={session.account.primary_role}
      activeRole={session.account.active_role}
      allowedRoles={allowedRoles}
    />
  );
}
