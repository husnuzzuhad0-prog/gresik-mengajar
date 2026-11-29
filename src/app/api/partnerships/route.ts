import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    if (body.website_hp) {
      return NextResponse.json({ message: "Pengajuan diterima." });
    }

    const partner_name = String(body.partner_name || "").trim();
    const partner_type = String(body.partner_type || "").trim();
    const contact_person = String(body.contact_person || "").trim();
    const contact_email = String(body.contact_email || "").trim();
    const contact_whatsapp = String(body.contact_whatsapp || "").trim();
    const proposal_message = String(body.proposal_message || "").trim();

    if (
      !partner_name ||
      !contact_person ||
      !contact_email ||
      !contact_whatsapp ||
      !proposal_message
    ) {
      return NextResponse.json(
        { error: "Mohon lengkapi seluruh data pengajuan kemitraan." },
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
    const { error } = await supabase.from("partnerships").insert({
      partner_name,
      partner_type: partner_type || "Lembaga Pendidikan",
      profile_description: proposal_message.slice(0, 200),
      contact_person,
      contact_email,
      contact_whatsapp,
      proposal_message,
      status: "pending",
    });

    if (error) {
      return NextResponse.json(
        { error: "Gagal menyimpan pengajuan kemitraan: " + error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({
      message:
        "Pengajuan kemitraan berhasil dikirim! Tim Gresik Mengajar akan segera menghubungi Anda.",
    });
  } catch {
    return NextResponse.json(
      { error: "Permintaan tidak valid." },
      { status: 400 }
    );
  }
}
