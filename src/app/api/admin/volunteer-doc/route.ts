import { NextResponse } from "next/server";
import { getAuthenticatedStaff } from "@/lib/supabase/server";
import { createServiceClient } from "@/lib/supabase/admin";

export async function GET(request: Request) {
  const auth = await getAuthenticatedStaff();
  if (auth.role !== "super_admin" && auth.role !== "pengurus") {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
  }

  const { searchParams } = new URL(request.url);
  const path = searchParams.get("path");
  if (!path) {
    return NextResponse.json({ error: "Path tidak ditemukan." }, { status: 400 });
  }

  const admin = createServiceClient();
  const { data, error } = await admin.storage
    .from("volunteer-docs")
    .createSignedUrl(path, 300);

  if (error || !data?.signedUrl) {
    return NextResponse.json(
      { error: "Gagal membuat tautan unduhan dokumen." },
      { status: 404 }
    );
  }

  return NextResponse.redirect(data.signedUrl);
}
