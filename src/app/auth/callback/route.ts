import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createServiceClient } from "@/lib/supabase/admin";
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
      const email = data.user.email.toLowerCase();
      const admin = createServiceClient();

      if (isAllowedAdminEmail(email)) {
        await admin
          .from("admin_users")
          .update({ last_login_at: new Date().toISOString() })
          .ilike("email", email);
        const safeNext = next.startsWith("/") ? next : "/admin";
        return NextResponse.redirect(`${origin}${safeNext}`);
      }

      // Cek apakah terdaftar sebagai Pengurus / Kontributor
      const { data: staff } = await admin
        .from("admin_users")
        .select("id, role, is_active")
        .ilike("email", email)
        .eq("is_active", true)
        .maybeSingle();

      if (staff && (staff.role === "kontributor" || staff.role === "pengurus")) {
        await admin
          .from("admin_users")
          .update({ last_login_at: new Date().toISOString() })
          .eq("id", staff.id);
        const safeNext = next.startsWith("/") ? next : "/admin";
        return NextResponse.redirect(`${origin}${safeNext}`);
      }

      // Cek apakah terdaftar sebagai Relawan yang sudah diverifikasi Super Admin / Pengurus
      const { data: vol } = await admin
        .from("volunteer_profiles")
        .select("id, verification_status, membership_status")
        .ilike("email", email)
        .maybeSingle();

      if (vol) {
        if (
          vol.verification_status === "approved" &&
          vol.membership_status === "active"
        ) {
          return NextResponse.redirect(`${origin}/portal/relawan`);
        }
        if (vol.verification_status === "pending") {
          return NextResponse.redirect(`${origin}/portal/status-pendaftaran`);
        }
        return NextResponse.redirect(`${origin}/portal/nonaktif`);
      }

      await supabase.auth.signOut();
      return NextResponse.redirect(`${origin}/admin/access-denied`);
    }
  }

  return NextResponse.redirect(`${origin}/admin/login?error=auth_failed`);
}
