import { NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/admin";
import { ALLOWED_ROLE_SWITCHES, getDomsSession } from "@/lib/doms-auth";
import type { DomsRole } from "@/types/database";

export async function POST(request: Request) {
  const session = await getDomsSession();
  if (!session.user || !session.account) {
    return NextResponse.json({ error: "Belum login." }, { status: 401 });
  }

  if (session.account.account_status !== "active") {
    return NextResponse.json(
      { error: "Status akun Anda sedang dibatasi/ditangguhkan." },
      { status: 403 }
    );
  }

  try {
    const { targetRole } = await request.json();
    const nextRole = String(targetRole || "") as DomsRole;
    const primaryRole = session.account.primary_role;
    const allowed = ALLOWED_ROLE_SWITCHES[primaryRole] || [];

    if (!allowed.includes(nextRole)) {
      return NextResponse.json(
        {
          error: `Role utama '${primaryRole}' tidak memiliki izin berpindah ke role '${nextRole}'.`,
        },
        { status: 403 }
      );
    }

    const admin = createServiceClient();
    const { error } = await admin
      .from("user_accounts")
      .update({ active_role: nextRole })
      .eq("id", session.account.id);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    await admin.from("activity_logs").insert({
      actor_user_id: session.account.id,
      actor_email: session.account.email,
      action: "SWITCH_ROLE",
      target_table: "user_accounts",
      target_id: session.account.id,
      details: {
        primary_role: primaryRole,
        previous_active_role: session.account.active_role,
        new_active_role: nextRole,
      },
    });

    const redirectMap: Record<DomsRole, string> = {
      super_admin: "/portal/pengurus",
      pengurus: "/portal/pengurus",
      kontributor: "/portal/kontributor",
      relawan: "/portal/relawan",
    };

    return NextResponse.json({
      active_role: nextRole,
      redirectTo: redirectMap[nextRole],
    });
  } catch {
    return NextResponse.json(
      { error: "Permintaan pergantian role tidak valid." },
      { status: 400 }
    );
  }
}
