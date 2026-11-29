import { createClient } from "@/lib/supabase/server";
import { GalleryManager } from "@/components/admin/GalleryManager";
import type { GalleryAlbum, GalleryItem } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function AdminDokumentasiPage() {
  const supabase = await createClient();
  const [{ data: albums }, { data: items }] = await Promise.all([
    supabase
      .from("gallery_albums")
      .select("*")
      .order("year", { ascending: false }),
    supabase
      .from("galleries")
      .select("*")
      .order("created_at", { ascending: false }),
  ]);

  return (
    <GalleryManager
      initialAlbums={(albums as GalleryAlbum[]) || []}
      initialItems={(items as GalleryItem[]) || []}
    />
  );
}
