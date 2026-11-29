import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    if (body.website_hp) {
      return NextResponse.json({ message: "Pesan diterima." });
    }

    const sender_name = String(body.sender_name || "").trim();
    const sender_email = String(body.sender_email || "").trim();
    const sender_whatsapp = String(body.sender_whatsapp || "").trim();
    const subject = String(body.subject || "").trim();
    const message = String(body.message || "").trim();

    if (!sender_name || !sender_email || !subject || !message) {
      return NextResponse.json(
        { error: "Mohon lengkapi nama, email, subjek, dan isi pesan." },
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
    const { error } = await supabase.from("contact_messages").insert({
      sender_name,
      sender_email,
      sender_whatsapp: sender_whatsapp || null,
      subject,
      message,
      status: "unread",
    });

    if (error) {
      return NextResponse.json(
        { error: "Gagal mengirim pesan: " + error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({
      message: "Pesan Anda berhasil dikirim ke administrator Gresik Mengajar.",
    });
  } catch {
    return NextResponse.json(
      { error: "Permintaan tidak valid." },
      { status: 400 }
    );
  }
}
