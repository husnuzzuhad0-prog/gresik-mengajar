import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isAllowedAdminEmail, isSupabaseConfigured } from "@/lib/supabase/config";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = searchParams.get("next") ?? "/admin";

  if (!isSupabaseConfigured()) {
    return NextResponse.redirect(`${origin}/admin/login?error=unconfigured`);
  }

  if (code) {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error && data.user && data.user.email) {
      const email = data.user.email;
      let isAuthorized = isAllowedAdminEmail(email);

      if (!isAuthorized) {
        const { data: staff } = await supabase
          .from("admin_users")
          .select("id, role, is_active")
          .ilike("email", email)
          .eq("is_active", true)
          .maybeSingle();

        if (
          staff &&
          (staff.role === "kontributor" || staff.role === "pengurus")
        ) {
          isAuthorized = true;
        }
      }

      if (!isAuthorized) {
        await supabase.auth.signOut();
        return NextResponse.redirect(`${origin}/admin/access-denied`);
      }

      // Update last_login_at pada tabel admin_users
      await supabase
        .from("admin_users")
        .update({ last_login_at: new Date().toISOString() })
        .ilike("email", email);

      const safeNext = next.startsWith("/") ? next : "/admin";
      return NextResponse.redirect(`${origin}${safeNext}`);
    }
  }

  return NextResponse.redirect(`${origin}/admin/login?error=auth_failed`);
}
