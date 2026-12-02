import { NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/admin";
import { getDomsSession } from "@/lib/doms-auth";

export async function POST(request: Request) {
  const session = await getDomsSession();
  if (!session.user || !session.account) {
    return NextResponse.json({ error: "Belum login." }, { status: 401 });
  }

  const userId = session.account.id;
  const role = session.account.active_role;
  const isPengurus = role === "pengurus" || role === "super_admin";
  const admin = createServiceClient();

  try {
    const { action, payload } = await request.json();

    if (action === "join_program") {
      const { program_id, role_in_program = "pelaksana" } = payload;
      const { data, error } = await admin
        .from("program_participants")
        .upsert(
          {
            program_id,
            user_id: userId,
            role_in_program,
            status: "registered",
          },
          { onConflict: "program_id,user_id" }
        )
        .select()
        .single();
      if (error) return NextResponse.json({ error: error.message }, { status: 400 });
      return NextResponse.json({ data });
    }

    if (action === "confirm_schedule") {
      const { schedule_id, confirmation_status } = payload;
      const { data, error } = await admin
        .from("volunteer_attendance")
        .upsert(
          {
            schedule_id,
            user_id: userId,
            confirmation_status,
          },
          { onConflict: "schedule_id,user_id" }
        )
        .select()
        .single();
      if (error) return NextResponse.json({ error: error.message }, { status: 400 });
      return NextResponse.json({ data });
    }

    if (action === "create_schedule") {
      if (!isPengurus) {
        return NextResponse.json({ error: "Khusus Pengurus." }, { status: 403 });
      }
      const { data, error } = await admin
        .from("activity_schedules")
        .insert({ ...payload, created_by: userId })
        .select()
        .single();
      if (error) return NextResponse.json({ error: error.message }, { status: 400 });
      await admin.from("notifications").insert({
        user_id: null,
        title: "Jadwal Kegiatan Baru",
        message: `${payload.title} pada ${payload.event_date} di ${payload.location}.`,
        notif_type: "schedule",
        link_url: "/portal/jadwal",
      });
      return NextResponse.json({ data });
    }

    if (action === "delete_schedule") {
      if (!isPengurus) {
        return NextResponse.json({ error: "Khusus Pengurus." }, { status: 403 });
      }
      const { error } = await admin
        .from("activity_schedules")
        .delete()
        .eq("id", payload.id);
      if (error) return NextResponse.json({ error: error.message }, { status: 400 });
      return NextResponse.json({ success: true });
    }

    if (action === "create_work_plan") {
      if (!["super_admin", "pengurus", "kontributor"].includes(role)) {
        return NextResponse.json({ error: "Tidak memiliki izin." }, { status: 403 });
      }
      const status = isPengurus
        ? payload.status || "approved"
        : "pending_approval";
      const { data, error } = await admin
        .from("work_plans")
        .insert({ ...payload, status, created_by: userId })
        .select()
        .single();
      if (error) return NextResponse.json({ error: error.message }, { status: 400 });
      return NextResponse.json({ data });
    }

    if (action === "update_work_plan") {
      if (!isPengurus) {
        return NextResponse.json({ error: "Khusus Pengurus." }, { status: 403 });
      }
      const { id, ...rest } = payload;
      const { data, error } = await admin
        .from("work_plans")
        .update(rest)
        .eq("id", id)
        .select()
        .single();
      if (error) return NextResponse.json({ error: error.message }, { status: 400 });
      return NextResponse.json({ data });
    }

    if (action === "comment_work_plan") {
      const { work_plan_id, comment } = payload;
      const { data, error } = await admin
        .from("work_plan_comments")
        .insert({
          work_plan_id,
          user_id: userId,
          author_name: session.volunteer?.full_name || session.account.full_name,
          comment,
        })
        .select()
        .single();
      if (error) return NextResponse.json({ error: error.message }, { status: 400 });
      return NextResponse.json({ data });
    }

    if (action === "confirm_work_plan") {
      const { work_plan_id, can_participate, commitment_statement, notes = "" } =
        payload;
      if (can_participate && !commitment_statement) {
        return NextResponse.json(
          {
            error:
              "Anda wajib mencentang pernyataan siap dan komitmen jika memilih bisa mengikuti.",
          },
          { status: 400 }
        );
      }
      const { data, error } = await admin
        .from("work_plan_confirmations")
        .upsert(
          {
            work_plan_id,
            user_id: userId,
            can_participate: Boolean(can_participate),
            commitment_statement: Boolean(commitment_statement),
            notes: String(notes || ""),
          },
          { onConflict: "work_plan_id,user_id" }
        )
        .select()
        .single();
      if (error) return NextResponse.json({ error: error.message }, { status: 400 });
      return NextResponse.json({ data });
    }

    if (action === "pengurus_confirm_volunteer") {
      if (!isPengurus) {
        return NextResponse.json({ error: "Khusus Pengurus." }, { status: 403 });
      }
      const { confirmation_id, confirmed_by_pengurus } = payload;
      const { data, error } = await admin
        .from("work_plan_confirmations")
        .update({
          confirmed_by_pengurus: Boolean(confirmed_by_pengurus),
          confirmed_at: confirmed_by_pengurus ? new Date().toISOString() : null,
        })
        .eq("id", confirmation_id)
        .select()
        .single();
      if (error) return NextResponse.json({ error: error.message }, { status: 400 });
      return NextResponse.json({ data });
    }

    if (action === "create_announcement") {
      if (!isPengurus) {
        return NextResponse.json({ error: "Khusus Pengurus." }, { status: 403 });
      }
      const { data, error } = await admin
        .from("announcements")
        .insert({
          ...payload,
          created_by: userId,
          author_name: session.volunteer?.full_name || session.account.full_name,
        })
        .select()
        .single();
      if (error) return NextResponse.json({ error: error.message }, { status: 400 });
      await admin.from("notifications").insert({
        user_id: null,
        title: `Pengumuman: ${payload.title}`,
        message: String(payload.content || "").slice(0, 120),
        notif_type: "announcement",
        link_url: "/portal/relawan",
      });
      return NextResponse.json({ data });
    }

    if (action === "issue_certificate") {
      if (!isPengurus) {
        return NextResponse.json({ error: "Khusus Pengurus." }, { status: 403 });
      }
      const certCode = `CERT-GM-${new Date().getFullYear()}-${Math.floor(
        1000 + Math.random() * 9000
      )}`;
      const { data, error } = await admin
        .from("certificates")
        .insert({
          ...payload,
          certificate_code: certCode,
          issued_by: session.volunteer?.full_name || session.account.full_name,
        })
        .select()
        .single();
      if (error) return NextResponse.json({ error: error.message }, { status: 400 });
      return NextResponse.json({ data });
    }

    if (action === "record_contribution") {
      if (!isPengurus) {
        return NextResponse.json({ error: "Khusus Pengurus." }, { status: 403 });
      }
      const { data, error } = await admin
        .from("contribution_histories")
        .insert(payload)
        .select()
        .single();
      if (error) return NextResponse.json({ error: error.message }, { status: 400 });
      return NextResponse.json({ data });
    }

    if (action === "update_my_privacy") {
      const { agreed_public_directory, show_institution_public, show_division_public } =
        payload;
      if (session.volunteer) {
        await admin
          .from("volunteer_profiles")
          .update({
            agreed_public_directory: Boolean(agreed_public_directory),
            show_institution_public: Boolean(show_institution_public),
            show_division_public: Boolean(show_division_public),
          })
          .eq("id", session.volunteer.id);
      }
      return NextResponse.json({ success: true });
    }

    if (action === "mark_notifications_read") {
      await admin
        .from("notifications")
        .update({ is_read: true })
        .eq("user_id", userId);
      return NextResponse.json({ success: true });
    }

    if (action === "submit_testimonial") {
      const { quote, rating = 5 } = payload;
      const { data, error } = await admin
        .from("testimonials")
        .insert({
          name: session.volunteer?.full_name || session.account.full_name,
          role: session.volunteer?.division?.name
            ? `Relawan — ${session.volunteer.division.name}`
            : "Relawan Aktif Gresik Mengajar",
          quote: String(quote || "").trim(),
          photo_url: session.volunteer?.photo_url || null,
          rating: Number(rating || 5),
          is_active: true,
          is_demo: false,
        })
        .select()
        .single();
      if (error) return NextResponse.json({ error: error.message }, { status: 400 });
      return NextResponse.json({ data });
    }

    return NextResponse.json({ error: "Aksi tidak dikenal." }, { status: 400 });
  } catch {
    return NextResponse.json(
      { error: "Gagal memproses aksi portal." },
      { status: 500 }
    );
  }
}
