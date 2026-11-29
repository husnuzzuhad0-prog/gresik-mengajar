import { NextResponse } from "next/server";
import { createClient, getAuthenticatedAdmin } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const auth = await getAuthenticatedAdmin();
  if (!auth.isAdmin) {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;
    const folder = String(formData.get("folder") || "uploads").replace(
      /[^a-zA-Z0-9_-]/g,
      ""
    );

    if (!file) {
      return NextResponse.json(
        { error: "File tidak ditemukan." },
        { status: 400 }
      );
    }

    const ext = file.name.split(".").pop() || "bin";
    const fileName = `${folder}/${Date.now()}-${Math.random()
      .toString(36)
      .slice(2, 8)}.${ext}`;

    const supabase = await createClient();
    const arrayBuffer = await file.arrayBuffer();
    const buffer = new Uint8Array(arrayBuffer);

    const { error } = await supabase.storage
      .from("media")
      .upload(fileName, buffer, {
        contentType: file.type,
        upsert: false,
      });

    if (error) {
      return NextResponse.json(
        { error: "Gagal mengunggah ke Supabase Storage: " + error.message },
        { status: 500 }
      );
    }

    const { data: publicData } = supabase.storage
      .from("media")
      .getPublicUrl(fileName);

    return NextResponse.json({ url: publicData.publicUrl, path: fileName });
  } catch {
    return NextResponse.json(
      { error: "Gagal memproses file upload." },
      { status: 500 }
    );
  }
}
