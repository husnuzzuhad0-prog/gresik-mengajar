-- ============================================================================
-- MIGRATION: FITUR INTERAKTIF & KONTEN PUBLIK DINAMIS (SUPER ADMIN)
-- Jalankan di Supabase SQL Editor jika tabel dasar sudah dibuat sebelumnya.
-- ============================================================================

-- 1. Tabel Testimoni (Suara Relawan & Mitra)
CREATE TABLE IF NOT EXISTS public.testimonials (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  role TEXT NOT NULL,
  quote TEXT NOT NULL,
  photo_url TEXT,
  rating INT NOT NULL DEFAULT 5 CHECK (rating >= 1 AND rating <= 5),
  display_order INT NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  is_demo BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.testimonials ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read active testimonials" ON public.testimonials;
CREATE POLICY "Public read active testimonials"
  ON public.testimonials FOR SELECT
  USING (is_active = true OR public.is_super_admin());

DROP POLICY IF EXISTS "Super admin write testimonials" ON public.testimonials;
CREATE POLICY "Super admin write testimonials"
  ON public.testimonials FOR ALL
  USING (public.is_super_admin())
  WITH CHECK (public.is_super_admin());

DROP TRIGGER IF EXISTS trg_updated_at_testimonials ON public.testimonials;
CREATE TRIGGER trg_updated_at_testimonials
  BEFORE UPDATE ON public.testimonials
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- 2. Tambahan kolom konten dinamis & fitur interaktif di website_settings
ALTER TABLE public.website_settings
  ADD COLUMN IF NOT EXISTS announcement_enabled BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS announcement_text TEXT NOT NULL DEFAULT 'Pendaftaran Relawan Gresik Mengajar Batch Baru Telah Dibuka!',
  ADD COLUMN IF NOT EXISTS announcement_link TEXT NOT NULL DEFAULT '/relawan',
  ADD COLUMN IF NOT EXISTS collab_title TEXT NOT NULL DEFAULT 'Mari Berkolaborasi untuk Pendidikan Gresik',
  ADD COLUMN IF NOT EXISTS collab_description TEXT NOT NULL DEFAULT 'Apakah Anda seorang pemuda yang ingin berbagi ilmu sebagai relawan, atau sekolah, perusahaan, dan lembaga yang ingin menjalin kemitraan? Mari bergerak bersama.',
  ADD COLUMN IF NOT EXISTS volunteer_page_title TEXT NOT NULL DEFAULT 'Jadilah Bagian dari Penggerak Pendidikan Gresik',
  ADD COLUMN IF NOT EXISTS volunteer_page_subtitle TEXT NOT NULL DEFAULT 'Satu langkah kepedulian Anda hari ini dapat menyalakan semangat belajar ratusan anak di Kabupaten Gresik.',
  ADD COLUMN IF NOT EXISTS volunteer_requirements TEXT[] NOT NULL DEFAULT ARRAY[
    'Memiliki kepedulian terhadap dunia pendidikan dan sosial di Kabupaten Gresik.',
    'Berusia minimal 17 tahun (mahasiswa, guru, profesional, maupun masyarakat umum).',
    'Berkomitmen mengikuti pembekalan dan jadwal kegiatan yang disepakati.',
    'Mampu bekerja sama dalam tim serta bersikap ramah terhadap anak-anak.'
  ],
  ADD COLUMN IF NOT EXISTS volunteer_benefits TEXT[] NOT NULL DEFAULT ARRAY[
    'Pengalaman langsung mengajar dan mendampingi siswa di berbagai kecamatan Gresik.',
    'Jejaring relawan lintas profesi dan komunitas penggerak pendidikan.',
    'Pelatihan kapasitas diri, public speaking, dan manajemen kegiatan sosial.',
    'Sertifikat resmi keaktifan relawan dari Gresik Mengajar.'
  ],
  ADD COLUMN IF NOT EXISTS partnership_page_title TEXT NOT NULL DEFAULT 'Kemitraan & Kolaborasi Strategis',
  ADD COLUMN IF NOT EXISTS partnership_page_subtitle TEXT NOT NULL DEFAULT 'Gresik Mengajar membuka ruang kolaborasi bersama sekolah, pemerintah daerah, dunia usaha (CSR), dan lembaga sosial untuk memperluas dampak pendidikan di Kabupaten Gresik.',
  ADD COLUMN IF NOT EXISTS faqs JSONB NOT NULL DEFAULT '[
    {"question": "Bagaimana cara bergabung menjadi relawan Gresik Mengajar?", "answer": "Anda dapat mendaftar langsung melalui halaman Relawan dengan mengisi formulir online. Tim kami akan menghubungi Anda melalui WhatsApp untuk tahap pembekalan."},
    {"question": "Apakah relawan harus berlatar belakang pendidikan/guru?", "answer": "Tidak harus. Mahasiswa, pekerja profesional, maupun masyarakat umum dari berbagai bidang dapat berkontribusi sebagai pengajar inspiratif, dokumentator, maupun tim logistik."},
    {"question": "Bagaimana cara sekolah atau perusahaan menjalin kemitraan?", "answer": "Silakan kunjungi halaman Kemitraan dan isi formulir pengajuan kolaborasi, atau hubungi kami langsung melalui WhatsApp resmi."}
  ]'::jsonb;

-- 3. Segarkan schema cache PostgREST agar tabel & kolom baru langsung terbaca
NOTIFY pgrst, 'reload schema';
