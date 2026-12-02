-- ============================================================================
-- MIGRATION: GRANULAR PERMISSIONS PENGURUS & CUSTOM DIKSI WEBSITE
-- ============================================================================

-- 1. Tambah kolom permissions per user pada admin_users (untuk Pengurus)
ALTER TABLE public.admin_users
  ADD COLUMN IF NOT EXISTS permissions TEXT[] NOT NULL DEFAULT ARRAY[
    'relawan', 'program', 'kemitraan', 'smms', 'jadwal', 'rencana_kerja', 'pengumuman', 'sertifikat'
  ];

-- 2. Tambah kolom custom_texts (diksi seluruh website) pada website_settings
ALTER TABLE public.website_settings
  ADD COLUMN IF NOT EXISTS custom_texts JSONB NOT NULL DEFAULT '{
    "programs_badge": "Program Unggulan",
    "programs_title": "Aksi Nyata untuk Pendidikan Gresik",
    "programs_subtitle": "Program kolaboratif yang dirancang untuk mendampingi siswa, guru, dan komunitas belajar di berbagai wilayah Kabupaten Gresik.",
    "news_badge": "Berita & Artikel",
    "news_title": "Kabar Terbaru dari Gresik Mengajar",
    "gallery_badge": "Galeri Dokumentasi",
    "gallery_title": "Jejak Langkah di Lapangan",
    "testimonials_badge": "Suara Relawan & Mitra",
    "testimonials_title": "Cerita & Testimoni Penggerak",
    "faq_badge": "Tanya Jawab",
    "faq_title": "Pertanyaan yang Sering Diajukan"
  }'::jsonb;

-- 3. Izinkan relawan aktif mengirim testimoni (default is_active = true agar langsung tampil atau bisa dimoderasi Super Admin)
DROP POLICY IF EXISTS "Active volunteer insert testimonial" ON public.testimonials;
CREATE POLICY "Active volunteer insert testimonial"
  ON public.testimonials FOR INSERT
  WITH CHECK (auth.uid() IS NOT NULL);

NOTIFY pgrst, 'reload schema';
