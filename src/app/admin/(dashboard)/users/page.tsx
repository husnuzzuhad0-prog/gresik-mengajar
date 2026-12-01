import { redirect } from "next/navigation";
import { createClient, getAuthenticatedStaff } from "@/lib/supabase/server";
import { UserRoleManager } from "@/components/admin/UserRoleManager";
import type { AdminUser } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function AdminUsersPage() {
  const auth = await getAuthenticatedStaff();
  if (auth.role !== "super_admin") {
    redirect("/admin");
  }

  const supabase = await createClient();
  const { data } = await supabase
    .from("admin_users")
    .select("*")
    .order("created_at", { ascending: true });

  return <UserRoleManager initialUsers={(data as AdminUser[]) || []} />;
}
