import { NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export async function POST(request: Request) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Database Supabase belum dikonfigurasi." },
      { status: 503 }
    );
  }

  try {
    const formData = await request.formData();
    const rawJson = String(formData.get("data") || "{}");
    const body = JSON.parse(rawJson);

    if (body.website_hp) {
      return NextResponse.json({ message: "Pendaftaran diterima." });
    }

    const username = String(body.username || "")
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9_.-]/g, "");
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");
    const full_name = String(body.full_name || "").trim();

    if (!username || username.length < 4) {
      return NextResponse.json(
        { error: "Username minimal 4 karakter (huruf, angka, titik, atau garis bawah)." },
        { status: 400 }
      );
    }
    if (!email || !email.includes("@")) {
      return NextResponse.json({ error: "Email tidak valid." }, { status: 400 });
    }
    if (password.length < 6) {
      return NextResponse.json(
        { error: "Password minimal 6 karakter." },
        { status: 400 }
      );
    }
    if (!full_name) {
      return NextResponse.json(
        { error: "Nama lengkap wajib diisi." },
        { status: 400 }
      );
    }
    if (
      !body.agreed_policy ||
      !body.agreed_ethics ||
      !body.agreed_data_accuracy ||
      !body.agreed_privacy
    ) {
      return NextResponse.json(
        { error: "Seluruh pernyataan persetujuan wajib dicentang." },
        { status: 400 }
      );
    }

    const photoFile = formData.get("photo") as File | null;
    const cvFile = formData.get("cv") as File | null;
    const certFile = formData.get("certificate") as File | null;

    if (!photoFile || photoFile.size === 0) {
      return NextResponse.json(
        { error: "Foto formal terbaru wajib diunggah (JPG/PNG)." },
        { status: 400 }
      );
    }
    if (photoFile.size > 3 * 1024 * 1024) {
      return NextResponse.json(
        { error: "Ukuran foto maksimal 3 MB." },
        { status: 400 }
      );
    }

    const admin = createServiceClient();

    // 1. Cek keunikan username & email
    const { data: existingUser } = await admin
      .from("user_accounts")
      .select("id, username, email")
      .or(`username.eq.${username},email.eq.${email}`)
      .maybeSingle();

    if (existingUser) {
      return NextResponse.json(
        {
          error:
            existingUser.username === username
              ? "Username sudah digunakan. Pilih username lain."
              : "Email sudah terdaftar. Silakan login atau gunakan fitur Lupa Password.",
        },
        { status: 409 }
      );
    }

    // 2. Buat akun di Supabase Auth (password di-hash aman oleh Supabase Auth)
    const { data: createdAuth, error: authErr } =
      await admin.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: {
          username,
          full_name,
        },
      });

    if (authErr || !createdAuth.user) {
      return NextResponse.json(
        { error: authErr?.message || "Gagal membuat akun pengguna." },
        { status: 400 }
      );
    }

    const userId = createdAuth.user.id;

    // 3. Upload foto formal ke bucket media & dokumen privat ke bucket volunteer-docs
    let photoUrl: string | null = null;
    let cvUrl: string | null = null;
    let certUrl: string | null = null;

    const photoExt = photoFile.name.split(".").pop() || "jpg";
    const photoPath = `volunteers/${userId}-photo-${Date.now()}.${photoExt}`;
    const photoBuf = new Uint8Array(await photoFile.arrayBuffer());
    const { error: upPhotoErr } = await admin.storage
      .from("media")
      .upload(photoPath, photoBuf, {
        contentType: photoFile.type,
        upsert: true,
      });
    if (!upPhotoErr) {
      photoUrl = admin.storage.from("media").getPublicUrl(photoPath).data
        .publicUrl;
    }

    if (cvFile && cvFile.size > 0) {
      const cvPath = `${userId}/cv-${Date.now()}.pdf`;
      const cvBuf = new Uint8Array(await cvFile.arrayBuffer());
      const { error: upCvErr } = await admin.storage
        .from("volunteer-docs")
        .upload(cvPath, cvBuf, { contentType: "application/pdf" });
      if (!upCvErr) cvUrl = cvPath;
    }

    if (certFile && certFile.size > 0) {
      const certPath = `${userId}/cert-${Date.now()}.pdf`;
      const certBuf = new Uint8Array(await certFile.arrayBuffer());
      const { error: upCertErr } = await admin.storage
        .from("volunteer-docs")
        .upload(certPath, certBuf, { contentType: "application/pdf" });
      if (!upCertErr) certUrl = certPath;
    }

    // 4. Simpan ke user_accounts
    await admin.from("user_accounts").insert({
      id: userId,
      username,
      email,
      full_name,
      primary_role: "relawan",
      active_role: "relawan",
      account_status: "active",
    });

    // 5. Simpan ke volunteer_profiles (status: pending verification, inactive membership)
    const { data: profile, error: profErr } = await admin
      .from("volunteer_profiles")
      .insert({
        user_id: userId,
        full_name,
        birth_place: body.birth_place || "",
        birth_date: body.birth_date || null,
        gender: body.gender || "Laki-laki",
        address: body.address || "",
        whatsapp: body.whatsapp || "",
        email,
        institution: body.institution || "",
        skills: body.skills || "",
        interests: body.interests || "",
        education_experience: body.education_experience || "",
        social_experience: body.social_experience || "",
        empowerment_experience: body.empowerment_experience || "",
        preferred_division: body.preferred_division || "",
        motivation_reason: body.motivation_reason || "",
        motivation_contribution: body.motivation_contribution || "",
        motivation_experience: body.motivation_experience || "",
        motivation_expectation: body.motivation_expectation || "",
        photo_url: photoUrl,
        cv_url: cvUrl,
        certificate_url: certUrl,
        agreed_policy: Boolean(body.agreed_policy),
        agreed_ethics: Boolean(body.agreed_ethics),
        agreed_data_accuracy: Boolean(body.agreed_data_accuracy),
        agreed_privacy: Boolean(body.agreed_privacy),
        agreed_public_directory: Boolean(body.agreed_public_directory),
        verification_status: "pending",
        membership_status: "inactive",
      })
      .select()
      .single();

    if (profErr || !profile) {
      return NextResponse.json(
        { error: profErr?.message || "Gagal menyimpan biodata relawan." },
        { status: 400 }
      );
    }

    // 6. Simpan riwayat pendidikan & pengalaman organisasi
    if (body.education?.institution_name) {
      await admin.from("volunteer_educations").insert({
        volunteer_id: profile.id,
        level: body.education.level || "S1",
        institution_name: body.education.institution_name,
        major: body.education.major || "",
        start_year: body.education.start_year || "",
        end_year: body.education.end_year || "",
      });
    }

    if (Array.isArray(body.experiences) && body.experiences.length > 0) {
      const validExps = body.experiences
        .filter((ex: { organization_name?: string }) =>
          ex.organization_name?.trim()
        )
        .map(
          (ex: {
            organization_name: string;
            position?: string;
            period?: string;
            description?: string;
          }) => ({
            volunteer_id: profile.id,
            organization_name: ex.organization_name,
            position: ex.position || "",
            period: ex.period || "",
            description: ex.description || "",
          })
        );
      if (validExps.length > 0) {
        await admin.from("volunteer_experiences").insert(validExps);
      }
    }

    // 7. Notifikasi untuk Pengurus & Audit Log
    await admin.from("notifications").insert({
      user_id: null,
      title: "Pendaftar Relawan Baru",
      message: `${full_name} (${body.institution || "Umum"}) mendaftar sebagai relawan dan menunggu verifikasi.`,
      notif_type: "volunteer_registration",
      link_url: "/portal/pengurus",
    });

    await admin.from("activity_logs").insert({
      actor_user_id: userId,
      actor_email: email,
      action: "REGISTER_VOLUNTEER",
      target_table: "volunteer_profiles",
      target_id: profile.id,
      details: { username, full_name },
    });

    return NextResponse.json({
      message:
        "Pendaftaran & pembuatan akun relawan berhasil! Status Anda saat ini MENUNGGU VERIFIKASI. Silakan login untuk memantau status pendaftaran.",
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Terjadi kesalahan saat memproses pendaftaran.",
      },
      { status: 500 }
    );
  }
}
