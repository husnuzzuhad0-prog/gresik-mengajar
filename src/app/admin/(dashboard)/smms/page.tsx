import { createClient, getAuthenticatedStaff } from "@/lib/supabase/server";
import { SmmsManager } from "@/components/admin/SmmsManager";
import type {
  GalleryItem,
  SocialAccount,
  SocialPost,
  StaffRole,
} from "@/types/database";

export const dynamic = "force-dynamic";

export default async function AdminSmmsPage() {
  const auth = await getAuthenticatedStaff();
  const supabase = await createClient();

  const [{ data: accounts }, { data: posts }, { data: media }] =
    await Promise.all([
      supabase.from("social_accounts").select("*").order("platform"),
      supabase
        .from("social_posts")
        .select("*")
        .order("created_at", { ascending: false }),
      supabase
        .from("galleries")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(24),
    ]);

  return (
    <SmmsManager
      initialAccounts={(accounts as SocialAccount[]) || []}
      initialPosts={(posts as SocialPost[]) || []}
      initialMedia={(media as GalleryItem[]) || []}
      userEmail={auth.user?.email || ""}
      userRole={(auth.role || "kontributor") as StaffRole}
    />
  );
}
