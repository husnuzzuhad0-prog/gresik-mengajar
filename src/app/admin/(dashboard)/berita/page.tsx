import { createClient } from "@/lib/supabase/server";
import { NewsManager } from "@/components/admin/NewsManager";
import type { NewsCategory, NewsItem } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function AdminBeritaPage() {
  const supabase = await createClient();
  const [{ data: news }, { data: categories }] = await Promise.all([
    supabase
      .from("news")
      .select("*, category:news_categories(*)")
      .order("created_at", { ascending: false }),
    supabase.from("news_categories").select("*").order("name"),
  ]);

  return (
    <NewsManager
      initialNews={(news as NewsItem[]) || []}
      categories={(categories as NewsCategory[]) || []}
    />
  );
}
