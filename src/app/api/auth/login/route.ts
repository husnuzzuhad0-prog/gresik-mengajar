import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createServiceClient } from "@/lib/supabase/admin";
import { isAllowedAdminEmail, isSupabaseConfigured } from "@/lib/supabase/config";

export async function POST(request: Request) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Database Supabase belum dikonfigurasi." },
      { status: 503 }
    );
  }

  try {
    const { identifier, password } = await request.json();
    const rawId = String(identifier || "").trim().toLowerCase();

    if (!rawId || !password) {
      return NextResponse.json(
        { error: "Email/Username dan password wajib diisi." },
        { status: 400 }
      );
    }

    const admin = createServiceClient();
    let targetEmail = rawId;

    // Jika input bukan format email, cari email berdasarkan username di user_accounts
    if (!rawId.includes("@")) {
      const { data: found } = await admin
        .from("user_accounts")
        .select("email")
        .eq("username", rawId)
        .maybeSingle();

      if (!found?.email) {
        return NextResponse.json(
          { error: "Username tidak ditemukan." },
          { status: 401 }
        );
      }
      targetEmail = found.email;
    }

    const supabase = await createClient();
    const { data: signInData, error: signInErr } =
      await supabase.auth.signInWithPassword({
        email: targetEmail,
        password,
      });

    if (signInErr || !signInData.user) {
      return NextResponse.json(
        { error: "Email/Username atau password salah." },
        { status: 401 }
      );
    }

    const userId = signInData.user.id;
    const email = signInData.user.email || targetEmail;

    // Pastikan record user_accounts tersedia
    let { data: account } = await admin
      .from("user_accounts")
      .select("*")
      .eq("id", userId)
      .maybeSingle();

    if (!account) {
      const isSuper = isAllowedAdminEmail(email);
      const { data: adminStaff } = await admin
        .from("admin_users")
        .select("role, full_name")
        .ilike("email", email)
        .maybeSingle();

      const resolvedRole = isSuper
        ? "super_admin"
        : (adminStaff?.role as string) || "relawan";

      const { data: inserted } = await admin
        .from("user_accounts")
        .insert({
          id: userId,
          username: email.split("@")[0].replace(/[^a-z0-9_.-]/g, "") + "_" + userId.slice(0, 4),
          email,
          full_name: adminStaff?.full_name || email.split("@")[0],
          primary_role: resolvedRole,
          active_role: resolvedRole,
          account_status: "active",
          is_online: true,
          last_seen_at: new Date().toISOString(),
        })
        .select()
        .single();
      account = inserted;
    } else {
      await admin
        .from("user_accounts")
        .update({ is_online: true, last_seen_at: new Date().toISOString() })
        .eq("id", userId);
    }

    if (account?.account_status && account.account_status !== "active") {
      return NextResponse.json({
        redirectTo: "/portal/nonaktif",
        status: account.account_status,
      });
    }

    const activeRole = account?.active_role || "relawan";

    if (activeRole === "super_admin" || activeRole === "pengurus") {
      return NextResponse.json({ redirectTo: "/portal/pengurus" });
    }
    if (activeRole === "kontributor") {
      return NextResponse.json({ redirectTo: "/portal/kontributor" });
    }

    // Jika role relawan, cek status verifikasi & keanggotaan
    const { data: vol } = await admin
      .from("volunteer_profiles")
      .select("verification_status, membership_status")
      .eq("user_id", userId)
      .maybeSingle();

    if (!vol || vol.verification_status !== "approved") {
      return NextResponse.json({ redirectTo: "/portal/status-pendaftaran" });
    }

    if (vol.membership_status !== "active") {
      return NextResponse.json({ redirectTo: "/portal/nonaktif" });
    }

    return NextResponse.json({ redirectTo: "/portal/relawan" });
  } catch {
    return NextResponse.json(
      { error: "Gagal memproses login." },
      { status: 500 }
    );
  }
}
