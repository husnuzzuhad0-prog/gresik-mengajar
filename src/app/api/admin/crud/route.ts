import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { createClient, getAuthenticatedAdmin } from "@/lib/supabase/server";

const ALLOWED_TABLES = new Set([
  "profiles",
  "organizational_members",
  "programs",
  "news",
  "news_categories",
  "gallery_albums",
  "galleries",
  "volunteers",
  "partnerships",
  "contact_messages",
  "website_settings",
  "testimonials",
]);

function revalidateAllPublic() {
  revalidatePath("/");
  revalidatePath("/profil");
  revalidatePath("/program");
  revalidatePath("/berita");
  revalidatePath("/dokumentasi");
  revalidatePath("/relawan");
  revalidatePath("/kemitraan");
  revalidatePath("/kontak");
}

export async function POST(request: Request) {
  const auth = await getAuthenticatedAdmin();
  if (!auth.isAdmin) {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
  }

  try {
    const { table, action, id, payload } = await request.json();

    if (!ALLOWED_TABLES.has(table)) {
      return NextResponse.json(
        { error: "Tabel tidak diizinkan." },
        { status: 400 }
      );
    }

    const supabase = await createClient();

    if (action === "insert") {
      const { data, error } = await supabase
        .from(table)
        .insert(payload)
        .select()
        .single();
      if (error) {
        return NextResponse.json({ error: error.message }, { status: 400 });
      }
      revalidateAllPublic();
      return NextResponse.json({ data });
    }

    if (action === "insert_many") {
      const { data, error } = await supabase
        .from(table)
        .insert(payload)
        .select();
      if (error) {
        return NextResponse.json({ error: error.message }, { status: 400 });
      }
      revalidateAllPublic();
      return NextResponse.json({ data });
    }

    if (action === "update") {
      if (!id) {
        return NextResponse.json({ error: "ID wajib diisi." }, { status: 400 });
      }
      const { data, error } = await supabase
        .from(table)
        .update(payload)
        .eq("id", id)
        .select()
        .single();
      if (error) {
        return NextResponse.json({ error: error.message }, { status: 400 });
      }
      revalidateAllPublic();
      return NextResponse.json({ data });
    }

    if (action === "delete") {
      if (!id) {
        return NextResponse.json({ error: "ID wajib diisi." }, { status: 400 });
      }
      const { error } = await supabase.from(table).delete().eq("id", id);
      if (error) {
        return NextResponse.json({ error: error.message }, { status: 400 });
      }
      revalidateAllPublic();
      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: "Aksi tidak valid." }, { status: 400 });
  } catch {
    return NextResponse.json(
      { error: "Terjadi kesalahan saat memproses permintaan." },
      { status: 500 }
    );
  }
}
