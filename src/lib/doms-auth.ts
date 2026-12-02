import { createClient } from "@/lib/supabase/server";
import { createServiceClient } from "@/lib/supabase/admin";
import { isAllowedAdminEmail, isSupabaseConfigured } from "@/lib/supabase/config";
import type { DomsRole, UserAccount, VolunteerProfile } from "@/types/database";

export const ALLOWED_ROLE_SWITCHES: Record<DomsRole, DomsRole[]> = {
  super_admin: ["super_admin", "pengurus", "kontributor", "relawan"],
  pengurus: ["pengurus", "kontributor", "relawan"],
  kontributor: ["kontributor", "relawan"],
  relawan: [],
};

export async function getDomsSession() {
  if (!isSupabaseConfigured()) {
    return { user: null, account: null, volunteer: null };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || !user.email) {
    return { user: null, account: null, volunteer: null };
  }

  const admin = createServiceClient();
  let { data: account } = await admin
    .from("user_accounts")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  if (!account) {
    const isSuper = isAllowedAdminEmail(user.email);
    const { data: staff } = await admin
      .from("admin_users")
      .select("role, full_name")
      .ilike("email", user.email)
      .maybeSingle();

    const primaryRole: DomsRole = isSuper
      ? "super_admin"
      : (staff?.role as DomsRole) || "relawan";

    const { data: created } = await admin
      .from("user_accounts")
      .insert({
        id: user.id,
        username:
          user.email.split("@")[0].replace(/[^a-z0-9_.-]/g, "") +
          "_" +
          user.id.slice(0, 4),
        email: user.email.toLowerCase(),
        full_name: staff?.full_name || user.email.split("@")[0],
        primary_role: primaryRole,
        active_role: primaryRole,
        account_status: "active",
      })
      .select()
      .single();

    account = created;
  }

  const { data: volunteer } = await admin
    .from("volunteer_profiles")
    .select("*, division:divisions(*)")
    .eq("user_id", user.id)
    .maybeSingle();

  return {
    user,
    account: (account as UserAccount) || null,
    volunteer: (volunteer as VolunteerProfile) || null,
  };
}
