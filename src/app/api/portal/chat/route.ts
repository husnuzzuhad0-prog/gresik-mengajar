import { NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/admin";
import { getDomsSession } from "@/lib/doms-auth";

export async function POST(request: Request) {
  const session = await getDomsSession();
  if (!session.user || !session.account) {
    return NextResponse.json({ error: "Belum login." }, { status: 401 });
  }

  // Pastikan hanya relawan aktif atau pengurus/kontributor aktif yang dapat menggunakan Ruang Relawan
  const isStaff =
    session.account.active_role === "super_admin" ||
    session.account.active_role === "pengurus" ||
    session.account.active_role === "kontributor";

  if (!isStaff && session.volunteer?.membership_status !== "active") {
    return NextResponse.json(
      { error: "Fitur Ruang Relawan hanya untuk relawan aktif." },
      { status: 403 }
    );
  }

  const admin = createServiceClient();
  const userId = session.account.id;
  const senderName =
    session.volunteer?.full_name || session.account.full_name || session.account.username;

  try {
    const body = await request.json();
    const { action } = body;

    if (action === "send_message") {
      const {
        group_id = null,
        conversation_id = null,
        content = "",
        attachment_url = null,
        attachment_name = null,
        attachment_type = null,
        reply_to_id = null,
        forwarded_from = null,
      } = body;

      if (!String(content).trim() && !attachment_url) {
        return NextResponse.json(
          { error: "Pesan atau lampiran tidak boleh kosong." },
          { status: 400 }
        );
      }

      const { data, error } = await admin
        .from("messages")
        .insert({
          group_id,
          conversation_id,
          sender_id: userId,
          sender_name: senderName,
          content: String(content).trim(),
          attachment_url,
          attachment_name,
          attachment_type,
          reply_to_id,
          forwarded_from,
          read_by: [userId],
        })
        .select()
        .single();

      if (error) return NextResponse.json({ error: error.message }, { status: 400 });

      await admin
        .from("user_accounts")
        .update({ is_online: true, last_seen_at: new Date().toISOString() })
        .eq("id", userId);

      return NextResponse.json({ data });
    }

    if (action === "open_conversation") {
      const targetUserId = String(body.target_user_id || "");
      if (!targetUserId || targetUserId === userId) {
        return NextResponse.json({ error: "Target tidak valid." }, { status: 400 });
      }

      const [p1, p2] = [userId, targetUserId].sort();
      let { data: conv } = await admin
        .from("conversations")
        .select("*")
        .eq("participant_one", p1)
        .eq("participant_two", p2)
        .maybeSingle();

      if (!conv) {
        const { data: created, error } = await admin
          .from("conversations")
          .insert({ participant_one: p1, participant_two: p2 })
          .select()
          .single();
        if (error) return NextResponse.json({ error: error.message }, { status: 400 });
        conv = created;
      }

      return NextResponse.json({ data: conv });
    }

    if (action === "create_group") {
      if (
        session.account.active_role !== "pengurus" &&
        session.account.active_role !== "super_admin"
      ) {
        return NextResponse.json({ error: "Khusus Pengurus." }, { status: 403 });
      }
      const { data, error } = await admin
        .from("chat_groups")
        .insert({
          name: body.name,
          description: body.description || "",
          group_type: body.group_type || "khusus",
          created_by: userId,
        })
        .select()
        .single();
      if (error) return NextResponse.json({ error: error.message }, { status: 400 });
      return NextResponse.json({ data });
    }

    if (action === "delete_message") {
      const msgId = body.message_id;
      const isPengurus =
        session.account.active_role === "pengurus" ||
        session.account.active_role === "super_admin";

      const query = admin
        .from("messages")
        .update({ is_deleted: true, content: "[Pesan dihapus]" })
        .eq("id", msgId);

      const { error } = isPengurus
        ? await query
        : await query.eq("sender_id", userId);

      if (error) return NextResponse.json({ error: error.message }, { status: 400 });
      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: "Aksi tidak valid." }, { status: 400 });
  } catch {
    return NextResponse.json(
      { error: "Gagal memproses pesan." },
      { status: 500 }
    );
  }
}
