import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    // Proteksi spam honeypot
    if (body.website_hp) {
      return NextResponse.json({ message: "Pendaftaran diterima." });
    }

    const full_name = String(body.full_name || "").trim();
    const email = String(body.email || "").trim();
    const whatsapp = String(body.whatsapp || "").trim();
    const domicile = String(body.domicile || "").trim();
    const education_occupation = String(body.education_occupation || "").trim();
    const motivation = String(body.motivation || "").trim();

    if (
      !full_name ||
      !email ||
      !whatsapp ||
      !domicile ||
      !education_occupation ||
      !motivation
    ) {
      return NextResponse.json(
        { error: "Mohon lengkapi seluruh kolom wajib." },
        { status: 400 }
      );
    }

    if (!isSupabaseConfigured()) {
      return NextResponse.json(
        {
          error:
            "Database Supabase belum dikonfigurasi (.env.local). Silakan lengkapi konfigurasi Supabase terlebih dahulu.",
        },
        { status: 503 }
      );
    }

    const supabase = await createClient();
    const { error } = await supabase.from("volunteers").insert({
      full_name,
      email,
      whatsapp,
      domicile,
      education_occupation,
      motivation,
      status: "pending",
    });

    if (error) {
      return NextResponse.json(
        { error: "Gagal menyimpan data pendaftaran: " + error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({
      message:
        "Pendaftaran relawan berhasil dikirim! Data Anda telah tersimpan dan akan ditinjau oleh admin.",
    });
  } catch {
    return NextResponse.json(
      { error: "Permintaan tidak valid." },
      { status: 400 }
    );
  }
}
