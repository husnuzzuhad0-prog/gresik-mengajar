import { redirect } from "next/navigation";
import { getAuthenticatedStaff } from "@/lib/supabase/server";
import { createServiceClient } from "@/lib/supabase/admin";
import { EcosystemControlClient } from "@/components/admin/EcosystemControlClient";
import type {
  AnnouncementItem,
  ChatGroup,
  Division,
  NewsCategory,
} from "@/types/database";

export const dynamic = "force-dynamic";

export default async function AdminEkosistemPage() {
  const auth = await getAuthenticatedStaff();
  if (auth.role !== "super_admin") {
    redirect("/admin");
  }

  const admin = createServiceClient();
  const [
    { data: divisions },
    { data: categories },
    { data: announcements },
    { data: groups },
    { data: auditLogs },
  ] = await Promise.all([
    admin.from("divisions").select("*").order("name"),
    admin.from("news_categories").select("*").order("name"),
    admin
      .from("announcements")
      .select("*")
      .order("created_at", { ascending: false }),
    admin.from("chat_groups").select("*").order("created_at"),
    admin
      .from("activity_logs")
      .select("id, actor_email, action, target_table, created_at")
      .order("created_at", { ascending: false })
      .limit(50),
  ]);

  return (
    <EcosystemControlClient
      initialDivisions={(divisions as Division[]) || []}
      initialCategories={(categories as NewsCategory[]) || []}
      initialAnnouncements={(announcements as AnnouncementItem[]) || []}
      initialGroups={(groups as ChatGroup[]) || []}
      auditLogs={auditLogs || []}
    />
  );
}
