import { createClient } from "@/lib/supabase/server";
import { MessageManager } from "@/components/admin/MessageManager";
import type { ContactMessage } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function AdminPesanPage() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("contact_messages")
    .select("*")
    .order("created_at", { ascending: false });

  return <MessageManager initialMessages={(data as ContactMessage[]) || []} />;
}
