import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { createServiceClient } from "@/lib/supabase/admin";
import { getDomsSession } from "@/lib/doms-auth";

export async function POST(request: Request) {
  const session = await getDomsSession();
  if (!session.user || !session.account) {
    return NextResponse.json({ error: "Belum login." }, { status: 401 });
  }

  // Validasi ketat: hanya active_role pengurus atau super_admin yang boleh memverifikasi/mengaktifkan relawan
  if (
    session.account.active_role !== "pengurus" &&
    session.account.active_role !== "super_admin"
  ) {
    return NextResponse.json(
      { error: "Akses ditolak. Hanya Pengurus aktif yang dapat memverifikasi relawan." },
      { status: 403 }
    );
  }

  try {
    const { volunteerId, action, reason = "", divisionId } = await request.json();
    if (!volunteerId || !action) {
      return NextResponse.json(
        { error: "Parameter tidak lengkap." },
        { status: 400 }
      );
    }

    const admin = createServiceClient();
    const { data: current, error: fetchErr } = await admin
      .from("volunteer_profiles")
      .select("*")
      .eq("id", volunteerId)
      .single();

    if (fetchErr || !current) {
      return NextResponse.json(
        { error: "Data relawan tidak ditemukan." },
        { status: 404 }
      );
    }

    const updates: Record<string, unknown> = {
      admin_notes: reason || current.admin_notes,
    };

    if (divisionId !== undefined) {
      updates.division_id = divisionId || null;
    }

    if (action === "approve") {
      updates.verification_status = "approved";
      updates.verified_by = session.account.id;
      updates.verified_at = new Date().toISOString();
    } else if (action === "reject") {
      updates.verification_status = "rejected";
      updates.membership_status = "inactive";
      updates.verified_by = session.account.id;
      updates.verified_at = new Date().toISOString();
    } else if (action === "activate" || action === "approve_and_activate") {
      updates.verification_status = "approved";
      updates.membership_status = "active";
      updates.verified_by = session.account.id;
      updates.verified_at = new Date().toISOString();
      if (!current.joined_at) {
        updates.joined_at = new Date().toISOString();
      }
      // Generate ID Relawan otomatis format GM-2026-0001 jika belum punya
      if (!current.volunteer_code) {
        const year = new Date().getFullYear();
        const { data: genCode, error: genErr } = await admin.rpc(
          "generate_volunteer_id",
          { p_year: year }
        );
        if (genErr || !genCode) {
          return NextResponse.json(
            { error: "Gagal membuat ID Relawan otomatis: " + genErr?.message },
            { status: 500 }
          );
        }
        updates.volunteer_code = genCode;
      }
    } else if (action === "deactivate") {
      updates.membership_status = "inactive";
    }

    const { data: updated, error: updErr } = await admin
      .from("volunteer_profiles")
      .update(updates)
      .eq("id", volunteerId)
      .select("*, division:divisions(*)")
      .single();

    if (updErr) {
      return NextResponse.json({ error: updErr.message }, { status: 400 });
    }

    // Catat riwayat perubahan status
    await admin.from("volunteer_status_histories").insert({
      volunteer_id: volunteerId,
      changed_by_user_id: session.account.id,
      changed_by_email: session.account.email,
      previous_verification_status: current.verification_status,
      new_verification_status: updated.verification_status,
      previous_membership_status: current.membership_status,
      new_membership_status: updated.membership_status,
      reason: reason || `Aksi: ${action}`,
    });

    // Kirim notifikasi ke calon relawan / relawan
    await admin.from("notifications").insert({
      user_id: current.user_id,
      title: "Pembaruan Status Keanggotaan Relawan",
      message:
        action === "activate" || action === "approve_and_activate"
          ? `Selamat! Akun relawan Anda telah aktif dengan ID Relawan ${updated.volunteer_code}.`
          : action === "reject"
          ? `Pendaftaran relawan Anda belum dapat disetujui. Catatan: ${reason || "-"}`
          : `Status keanggotaan Anda diperbarui (${updated.membership_status}).`,
      notif_type: "volunteer_status",
      link_url: "/portal/relawan",
    });

    await admin.from("activity_logs").insert({
      actor_user_id: session.account.id,
      actor_email: session.account.email,
      action: `VOLUNTEER_${action.toUpperCase()}`,
      target_table: "volunteer_profiles",
      target_id: volunteerId,
      details: {
        volunteer_code: updated.volunteer_code,
        reason,
      },
    });

    revalidatePath("/direktori-relawan");
    return NextResponse.json({ data: updated });
  } catch {
    return NextResponse.json(
      { error: "Gagal memproses verifikasi relawan." },
      { status: 500 }
    );
  }
}
