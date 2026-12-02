import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { createClient, getAuthenticatedStaff } from "@/lib/supabase/server";
import { canRoleAccessTable, isAllowedAdminEmail } from "@/lib/supabase/config";

const ALLOWED_TABLES = new Set([
  "admin_users",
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
  "social_accounts",
  "social_posts",
  "divisions",
  "announcements",
  "chat_groups",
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
  const auth = await getAuthenticatedStaff();
  if (!auth.isStaff || !auth.role) {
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

    if (!canRoleAccessTable(auth.role, table)) {
      return NextResponse.json(
        {
          error: `Role '${auth.role}' tidak memiliki izin mengelola tabel '${table}'.`,
        },
        { status: 403 }
      );
    }

    // Proteksi ekstra: Super Admin utama tidak boleh dihapus atau diturunkan rolenya
    if (table === "admin_users" && payload && typeof payload === "object") {
      const targetEmail = (payload as { email?: string }).email;
      if (targetEmail && isAllowedAdminEmail(targetEmail)) {
        return NextResponse.json(
          { error: "Akun Super Admin utama tidak dapat dimodifikasi." },
          { status: 400 }
        );
      }
      const requestedRole = (payload as { role?: string }).role;
      if (
        requestedRole &&
        requestedRole !== "kontributor" &&
        requestedRole !== "pengurus"
      ) {
        return NextResponse.json(
          { error: "Role hanya boleh kontributor atau pengurus." },
          { status: 400 }
        );
      }
    }

    // Proteksi ekstra: Kontributor & Pengurus tidak boleh langsung approve/publish social_posts
    if (
      table === "social_posts" &&
      auth.role !== "super_admin" &&
      payload &&
      typeof payload === "object"
    ) {
      const requestedStatus = (payload as { status?: string }).status;
      if (
        requestedStatus &&
        ["approved", "scheduled", "published"].includes(requestedStatus)
      ) {
        return NextResponse.json(
          {
            error:
              "Hanya Super Admin yang dapat menyetujui (Approval) atau mempublikasikan konten media sosial.",
          },
          { status: 403 }
        );
      }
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
