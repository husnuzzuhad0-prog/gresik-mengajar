import { NextResponse } from "next/server";
import { getDomsSession } from "@/lib/doms-auth";
import { createServiceClient } from "@/lib/supabase/admin";

export async function GET() {
  const session = await getDomsSession();
  if (!session.user || !session.account) {
    return NextResponse.json({ authenticated: false });
  }

  const isStaff =
    session.account.active_role === "super_admin" ||
    session.account.active_role === "pengurus" ||
    session.account.active_role === "kontributor";

  if (!isStaff && session.volunteer?.membership_status !== "active") {
    return NextResponse.json({ authenticated: false });
  }

  const admin = createServiceClient();
  const [{ data: groups }, { data: peers }, { data: messages }] =
    await Promise.all([
      admin
        .from("chat_groups")
        .select("*")
        .eq("is_archived", false)
        .order("created_at", { ascending: true }),
      admin
        .from("user_accounts")
        .select("id, full_name, username, primary_role, active_role, is_online")
        .eq("account_status", "active")
        .order("full_name"),
      admin
        .from("messages")
        .select("*")
        .not("group_id", "is", null)
        .order("created_at", { ascending: true })
        .limit(60),
    ]);

  return NextResponse.json({
    authenticated: true,
    currentUser: {
      id: session.account.id,
      full_name: session.volunteer?.full_name || session.account.full_name,
      role: session.account.active_role,
    },
    groups: groups || [],
    peers: peers || [],
    messages: messages || [],
  });
}
