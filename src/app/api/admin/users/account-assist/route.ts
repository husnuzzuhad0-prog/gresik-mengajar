import { NextResponse } from "next/server";
import { getAuthenticatedStaff } from "@/lib/supabase/server";
import { createServiceClient } from "@/lib/supabase/admin";

export async function POST(request: Request) {
  const auth = await getAuthenticatedStaff();
  if (auth.role !== "super_admin") {
    return NextResponse.json(
      { error: "Hanya Super Admin yang dapat mengelola password & akun." },
      { status: 403 }
    );
  }

  try {
    const { action, email, username, newPassword, targetUserId } =
      await request.json();
    const admin = createServiceClient();

    if (action === "setup_super_admin_credentials") {
      const cleanEmail = (auth.user?.email || "husnuzzuhad0@gmail.com").toLowerCase();
      const cleanUsername = String(username || "superadmin")
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9_.-]/g, "");

      if (!newPassword || String(newPassword).length < 6) {
        return NextResponse.json(
          { error: "Password minimal 6 karakter." },
          { status: 400 }
        );
      }

      const { error: authErr } = await admin.auth.admin.updateUserById(
        auth.user!.id,
        { password: String(newPassword) }
      );
      if (authErr) {
        return NextResponse.json({ error: authErr.message }, { status: 400 });
      }

      await admin.from("user_accounts").upsert(
        {
          id: auth.user!.id,
          username: cleanUsername,
          email: cleanEmail,
          full_name: "Super Admin Gresik Mengajar",
          primary_role: "super_admin",
          active_role: "super_admin",
          account_status: "active",
        },
        { onConflict: "id" }
      );

      return NextResponse.json({
        message: `Kredensial Super Admin (${cleanUsername} / ${cleanEmail}) berhasil disimpan. Anda kini bisa login via Google maupun Username/Password.`,
      });
    }

    if (action === "reset_user_password") {
      if (!newPassword || String(newPassword).length < 6) {
        return NextResponse.json(
          { error: "Password sementara minimal 6 karakter." },
          { status: 400 }
        );
      }

      let uid = targetUserId;
      if (!uid && email) {
        const { data: acc } = await admin
          .from("user_accounts")
          .select("id")
          .ilike("email", String(email).trim())
          .maybeSingle();
        uid = acc?.id;
      }

      if (!uid) {
        return NextResponse.json(
          { error: "Akun pengguna belum ditemukan di user_accounts." },
          { status: 404 }
        );
      }

      const { error: updErr } = await admin.auth.admin.updateUserById(uid, {
        password: String(newPassword),
      });
      if (updErr) {
        return NextResponse.json({ error: updErr.message }, { status: 400 });
      }

      return NextResponse.json({
        message: "Password pengguna berhasil direset oleh Super Admin.",
      });
    }

    return NextResponse.json({ error: "Aksi tidak valid." }, { status: 400 });
  } catch {
    return NextResponse.json(
      { error: "Gagal memproses bantuan akun." },
      { status: 500 }
    );
  }
}
