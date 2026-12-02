import { redirect } from "next/navigation";
import { getDomsSession } from "@/lib/doms-auth";
import { createServiceClient } from "@/lib/supabase/admin";
import { RuangRelawanClient } from "@/components/portal/RuangRelawanClient";
import type { ChatGroup, ChatMessage } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function RuangRelawanPage() {
  const session = await getDomsSession();
  if (!session.user || !session.account) redirect("/login");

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
        .select("id, full_name, username, is_online, last_seen_at")
        .eq("account_status", "active")
        .order("full_name"),
      admin
        .from("messages")
        .select("*")
        .not("group_id", "is", null)
        .order("created_at", { ascending: true })
        .limit(100),
    ]);

  return (
    <RuangRelawanClient
      currentUserId={session.account.id}
      activeRole={session.account.active_role}
      initialGroups={(groups as ChatGroup[]) || []}
      peers={peers || []}
      initialMessages={(messages as ChatMessage[]) || []}
    />
  );
}
