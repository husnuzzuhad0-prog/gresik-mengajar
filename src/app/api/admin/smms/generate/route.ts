import { NextResponse } from "next/server";
import { getAuthenticatedStaff } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const auth = await getAuthenticatedStaff();
  if (!auth.isStaff) {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
  }

  try {
    const { topic, tone = "Inspiratif", platforms = [] } = await request.json();
    const cleanTopic = String(topic || "").trim();

    if (!cleanTopic) {
      return NextResponse.json(
        { error: "Topik konten wajib diisi." },
        { status: 400 }
      );
    }

    const geminiKey = process.env.GEMINI_API_KEY;
    if (geminiKey) {
      try {
        const prompt = `Kamu adalah Digital Content Strategist untuk komunitas pendidikan sosial "Gresik Mengajar" di Kabupaten Gresik, Jawa Timur.
Buatlah 1 paket konten media sosial untuk topik: "${cleanTopic}" dengan gaya bahasa "${tone}" dan target platform: ${(platforms as string[]).join(", ") || "Instagram, TikTok, Facebook, YouTube"}.
Balas HANYA dalam format JSON valid dengan field:
{
  "title": "judul singkat konten",
  "caption": "caption menarik dengan call-to-action bergabung relawan / kolaborasi",
  "hashtags": "#GresikMengajar #PendidikanGresik ...",
  "ideas": ["ide konten visual 1", "ide konten visual 2", "ide konten visual 3"]
}`;
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${geminiKey}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              contents: [{ parts: [{ text: prompt }] }],
              generationConfig: { responseMimeType: "application/json" },
            }),
          }
        );
        if (res.ok) {
          const json = await res.json();
          const text = json?.candidates?.[0]?.content?.parts?.[0]?.text;
          if (text) {
            return NextResponse.json({ ...JSON.parse(text), source: "gemini" });
          }
        }
      } catch {
        // Fallback ke generator template bawaan jika API eksternal gagal
      }
    }

    // Smart Built-in Content Generator (bekerja langsung tanpa API key eksternal)
    const toneOpening: Record<string, string> = {
      Inspiratif:
        "Setiap langkah kecil kepedulian hari ini adalah cahaya besar bagi masa depan anak-anak Gresik.",
      Edukatif:
        "Tahukah kamu? Pendampingan belajar yang menyenangkan mampu meningkatkan minat baca siswa secara signifikan.",
      Santai:
        "Halo Sobat Gresik! Yuk intip keseruan gerakan kebaikan bareng kakak-kakak relawan Gresik Mengajar!",
      Formal:
        "Komunitas Gresik Mengajar terus berkomitmen menghadirkan program pendidikan inklusif di Kabupaten Gresik.",
    };

    const opening = toneOpening[tone] || toneOpening.Inspiratif;
    const platformHint =
      (platforms as string[]).includes("tiktok") ||
      (platforms as string[]).includes("youtube")
        ? "\n\nTonton video lengkapnya dan bagikan semangat kebaikan ini ke teman-temanmu!"
        : "\n\nSimpan & bagikan postingan ini agar lebih banyak pemuda Gresik tergerak bersama!";

    const generated = {
      title: `${cleanTopic} — Gresik Mengajar`,
      caption: `${opening}\n\nHari ini kami mengangkat topik: "${cleanTopic}". Bersama relawan, sekolah, dan masyarakat Kabupaten Gresik, kita wujudkan ekosistem belajar yang bermakna dan penuh harapan.${platformHint}\n\nIngin ikut berkontribusi? Daftar menjadi relawan melalui website resmi kami!`,
      hashtags:
        "#GresikMengajar #RelawanPendidikan #Gresik #PendidikanIndonesia #KomunitasSosial #LiterasiGresik",
      ideas: [
        `Video pendek (Reels/TikTok/Shorts) 30 detik tentang "${cleanTopic}" dengan opening pertanyaan yang menggugah.`,
        `Carousel 5 slide infografis/foto kegiatan lapangan terkait "${cleanTopic}" dengan warna biru tua & aksen oranye.`,
        `Wawancara singkat (15 detik) kesan relawan atau siswa mengenai "${cleanTopic}".`,
      ],
      source: "template",
    };

    return NextResponse.json(generated);
  } catch {
    return NextResponse.json(
      { error: "Gagal menghasilkan ide konten." },
      { status: 500 }
    );
  }
}
