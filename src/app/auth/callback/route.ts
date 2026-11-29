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

    if (!error && data.user) {
      if (!isAllowedAdminEmail(data.user.email)) {
        // Tolak akses email selain husnuzzuhad0@gmail.com dan logout sesi
        await supabase.auth.signOut();
        return NextResponse.redirect(`${origin}/admin/access-denied`);
      }

      // Update last_login_at pada tabel admin_users
      await supabase
        .from("admin_users")
        .update({ last_login_at: new Date().toISOString() })
        .ilike("email", data.user.email!);

      const safeNext = next.startsWith("/") ? next : "/admin";
      return NextResponse.redirect(`${origin}${safeNext}`);
    }
  }

  return NextResponse.redirect(`${origin}/admin/login?error=auth_failed`);
}
