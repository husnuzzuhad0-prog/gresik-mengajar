import { NextResponse } from "next/server";
import { createClient, getAuthenticatedAdmin } from "@/lib/supabase/server";

export async function GET() {
  const auth = await getAuthenticatedAdmin();
  if (!auth.isAdmin) {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
  }

  const supabase = await createClient();
  const tables = [
    "profiles",
    "organizational_members",
    "programs",
    "news_categories",
    "news",
    "gallery_albums",
    "galleries",
    "volunteers",
    "partnerships",
    "contact_messages",
    "website_settings",
    "testimonials",
    "social_accounts",
    "social_posts",
  ];

  const backup: Record<string, unknown> = {
    exported_at: new Date().toISOString(),
    exported_by: auth.user?.email,
  };

  for (const tbl of tables) {
    const { data } = await supabase.from(tbl).select("*");
    backup[tbl] = data || [];
  }

  return new NextResponse(JSON.stringify(backup, null, 2), {
    status: 200,
    headers: {
      "Content-Type": "application/json",
      "Content-Disposition": `attachment; filename="gresik-mengajar-backup-${new Date()
        .toISOString()
        .slice(0, 10)}.json"`,
    },
  });
}
