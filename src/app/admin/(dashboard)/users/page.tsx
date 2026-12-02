import { redirect } from "next/navigation";
import { createClient, getAuthenticatedStaff } from "@/lib/supabase/server";
import { createServiceClient } from "@/lib/supabase/admin";
import { UserRoleManager } from "@/components/admin/UserRoleManager";
import type { AdminUser, UserAccount } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function AdminUsersPage() {
  const auth = await getAuthenticatedStaff();
  if (auth.role !== "super_admin") {
    redirect("/admin");
  }

  const supabase = await createClient();
  const admin = createServiceClient();
  const [{ data }, { data: allAccounts }] = await Promise.all([
    supabase
      .from("admin_users")
      .select("*")
      .order("created_at", { ascending: true }),
    admin
      .from("user_accounts")
      .select("id, username, email, full_name, primary_role, active_role")
      .order("full_name"),
  ]);

  return (
    <UserRoleManager
      initialUsers={(data as AdminUser[]) || []}
      allAccounts={(allAccounts as UserAccount[]) || []}
    />
  );
}
