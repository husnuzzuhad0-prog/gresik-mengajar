-- ============================================================================
-- GRESIK MENGAJAR - SUPABASE POSTGRESQL SCHEMA & ROW LEVEL SECURITY (RLS)
-- ============================================================================
-- Jalankan script ini di Supabase SQL Editor untuk membuat seluruh tabel,
-- relasi, index, fungsi keamanan, RLS policies, storage bucket, dan data awal.
-- ============================================================================

-- Extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================================
-- 1. ADMIN USERS & SECURITY FUNCTION
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.admin_users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL DEFAULT 'Administrator Utama',
  role TEXT NOT NULL DEFAULT 'super_admin' CHECK (role IN ('super_admin', 'kontributor', 'pengurus')),
  is_active BOOLEAN NOT NULL DEFAULT true,
  last_login_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Seed satu-satunya Super Admin utama
INSERT INTO public.admin_users (email, full_name, role, is_active)
VALUES ('husnuzzuhad0@gmail.com', 'Husnuz Zuhad (Super Admin)', 'super_admin', true)
ON CONFLICT (email) DO UPDATE SET is_active = true, role = 'super_admin';

-- Fungsi validasi Super Admin di level database (RLS)
CREATE OR REPLACE FUNCTION public.is_super_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    lower(coalesce(auth.jwt() ->> 'email', '')) = 'husnuzzuhad0@gmail.com'
    AND EXISTS (
      SELECT 1
      FROM public.admin_users
      WHERE lower(email) = 'husnuzzuhad0@gmail.com'
        AND is_active = true
    );
$$;

-- ============================================================================
-- 2. PROFILES (Profil Organisasi: Sejarah, Visi, Misi, Nilai, Tujuan)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  history TEXT NOT NULL DEFAULT '',
  background TEXT NOT NULL DEFAULT '',
  vision TEXT NOT NULL DEFAULT '',
  mission TEXT[] NOT NULL DEFAULT '{}',
  objectives TEXT[] NOT NULL DEFAULT '{}',
  core_values JSONB NOT NULL DEFAULT '[]'::jsonb,
  cover_image_url TEXT,
  activity_images TEXT[] NOT NULL DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================================================
-- 3. ORGANIZATIONAL MEMBERS (Struktur Organisasi, Pendiri & Pengurus)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.organizational_members (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  position TEXT NOT NULL,
  division TEXT NOT NULL DEFAULT 'Pengurus Inti',
  is_founder BOOLEAN NOT NULL DEFAULT false,
  bio TEXT,
  photo_url TEXT,
  instagram_url TEXT,
  linkedin_url TEXT,
  display_order INT NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================================================
-- 4. PROGRAMS (Program Pendidikan & Sosial)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.programs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  cover_image_url TEXT,
  short_description TEXT NOT NULL,
  description TEXT NOT NULL,
  objectives TEXT NOT NULL DEFAULT '',
  beneficiaries TEXT NOT NULL DEFAULT '',
  location TEXT NOT NULL DEFAULT 'Kabupaten Gresik',
  schedule TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'upcoming', 'completed', 'draft')),
  documentation_urls TEXT[] NOT NULL DEFAULT '{}',
  is_featured BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================================================
-- 5. NEWS CATEGORIES & NEWS (Portal Berita & Artikel)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.news_categories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT UNIQUE NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

INSERT INTO public.news_categories (name, slug, description) VALUES
  ('Berita Kegiatan', 'berita-kegiatan', 'Liputan kegiatan lapangan komunitas Gresik Mengajar'),
  ('Pendidikan', 'pendidikan', 'Isu, inovasi, dan gerakan literasi serta pendidikan'),
  ('Pengabdian Masyarakat', 'pengabdian-masyarakat', 'Aksi sosial dan pemberdayaan masyarakat Gresik'),
  ('Cerita Relawan', 'cerita-relawan', 'Kisah inspiratif dari para relawan pengajar dan penggerak'),
  ('Opini dan Artikel', 'opini-dan-artikel', 'Gagasan dan refleksi seputar pendidikan daerah'),
  ('Informasi Komunitas', 'informasi-komunitas', 'Kabar internal dan pembaruan komunitas'),
  ('Pengumuman', 'pengumuman', 'Informasi resmi rekrutmen dan agenda Gresik Mengajar')
ON CONFLICT (slug) DO NOTHING;

CREATE TABLE IF NOT EXISTS public.news (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  summary TEXT NOT NULL,
  content TEXT NOT NULL,
  thumbnail_url TEXT,
  author_name TEXT NOT NULL DEFAULT 'Tim Redaksi Gresik Mengajar',
  category_id UUID REFERENCES public.news_categories(id) ON DELETE SET NULL,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'scheduled')),
  published_at TIMESTAMPTZ,
  views_count INT NOT NULL DEFAULT 0,
  seo_title TEXT,
  meta_description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_news_status_published_at ON public.news(status, published_at DESC);
CREATE INDEX IF NOT EXISTS idx_news_category_id ON public.news(category_id);

-- ============================================================================
-- 6. GALLERY ALBUMS & GALLERIES (Dokumentasi Foto & Video)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.gallery_albums (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  description TEXT,
  category TEXT NOT NULL DEFAULT 'Kegiatan Mengajar',
  year INT NOT NULL DEFAULT EXTRACT(YEAR FROM now())::INT,
  cover_image_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.galleries (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  album_id UUID REFERENCES public.gallery_albums(id) ON DELETE CASCADE,
  media_type TEXT NOT NULL DEFAULT 'photo' CHECK (media_type IN ('photo', 'video')),
  media_url TEXT NOT NULL,
  caption TEXT NOT NULL DEFAULT '',
  event_date DATE,
  location TEXT DEFAULT 'Kabupaten Gresik',
  category TEXT NOT NULL DEFAULT 'Kegiatan Mengajar',
  year INT NOT NULL DEFAULT EXTRACT(YEAR FROM now())::INT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================================================
-- 7. VOLUNTEERS (Pendaftaran & Manajemen Relawan)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.volunteers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  whatsapp TEXT NOT NULL,
  domicile TEXT NOT NULL,
  education_occupation TEXT NOT NULL,
  motivation TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'reviewed', 'accepted', 'rejected')),
  admin_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================================================
-- 8. PARTNERSHIPS (Kemitraan & Pengajuan Kolaborasi)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.partnerships (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  partner_name TEXT NOT NULL,
  partner_type TEXT NOT NULL DEFAULT 'Lembaga Pendidikan',
  logo_url TEXT,
  profile_description TEXT NOT NULL DEFAULT '',
  collaboration_doc_url TEXT,
  contact_person TEXT,
  contact_email TEXT,
  contact_whatsapp TEXT,
  proposal_message TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('active', 'pending', 'archived')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================================================
-- 9. CONTACT MESSAGES (Pesan Masuk dari Halaman Kontak)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.contact_messages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  sender_name TEXT NOT NULL,
  sender_email TEXT NOT NULL,
  sender_whatsapp TEXT,
  subject TEXT NOT NULL,
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'unread' CHECK (status IN ('unread', 'read', 'replied')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================================================
-- 10. WEBSITE SETTINGS (Pengaturan Global Website & Tema)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.website_settings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  site_name TEXT NOT NULL DEFAULT 'GRESIK MENGAJAR',
  tagline TEXT NOT NULL DEFAULT 'Menggerakkan Pendidikan, Menumbuhkan Harapan di Gresik',
  logo_url TEXT,
  favicon_url TEXT,
  primary_color TEXT NOT NULL DEFAULT '#0F294A',
  secondary_color TEXT NOT NULL DEFAULT '#1E88E5',
  accent_color TEXT NOT NULL DEFAULT '#F97316',
  hero_title TEXT NOT NULL DEFAULT 'Bersama Menyalakan Cahaya Pendidikan untuk Anak-Anak Gresik',
  hero_subtitle TEXT NOT NULL DEFAULT 'Komunitas sosial dan pendidikan di Kabupaten Gresik yang mempertemukan relawan, sekolah, dan masyarakat untuk menghadirkan pembelajaran yang bermakna.',
  hero_banners TEXT[] NOT NULL DEFAULT '{}',
  stats_volunteers INT NOT NULL DEFAULT 0,
  stats_programs INT NOT NULL DEFAULT 0,
  stats_activities INT NOT NULL DEFAULT 0,
  stats_partners INT NOT NULL DEFAULT 0,
  stats_beneficiaries INT NOT NULL DEFAULT 0,
  is_demo_stats BOOLEAN NOT NULL DEFAULT true,
  contact_address TEXT NOT NULL DEFAULT 'Kabupaten Gresik, Jawa Timur, Indonesia',
  contact_email TEXT NOT NULL DEFAULT 'halo@gresikmengajar.org',
  contact_whatsapp TEXT NOT NULL DEFAULT '6281234567890',
  google_maps_embed TEXT,
  instagram_url TEXT,
  youtube_url TEXT,
  tiktok_url TEXT,
  linkedin_url TEXT,
  footer_description TEXT NOT NULL DEFAULT 'Gresik Mengajar adalah komunitas sosial dan pendidikan berbasis kerelawanan di Kabupaten Gresik, Jawa Timur.',
  seo_title TEXT NOT NULL DEFAULT 'Gresik Mengajar | Komunitas Sosial & Pendidikan Kabupaten Gresik',
  seo_description TEXT NOT NULL DEFAULT 'Website resmi komunitas Gresik Mengajar. Pusat informasi program pendidikan, berita kegiatan, dokumentasi, kemitraan, dan pendaftaran relawan di Gresik.',
  google_analytics_id TEXT,
  announcement_enabled BOOLEAN NOT NULL DEFAULT false,
  announcement_text TEXT NOT NULL DEFAULT 'Pendaftaran Relawan Gresik Mengajar Batch Baru Telah Dibuka!',
  announcement_link TEXT NOT NULL DEFAULT '/relawan',
  collab_title TEXT NOT NULL DEFAULT 'Mari Berkolaborasi untuk Pendidikan Gresik',
  collab_description TEXT NOT NULL DEFAULT 'Apakah Anda seorang pemuda yang ingin berbagi ilmu sebagai relawan, atau sekolah, perusahaan, dan lembaga yang ingin menjalin kemitraan? Mari bergerak bersama.',
  volunteer_page_title TEXT NOT NULL DEFAULT 'Jadilah Bagian dari Penggerak Pendidikan Gresik',
  volunteer_page_subtitle TEXT NOT NULL DEFAULT 'Satu langkah kepedulian Anda hari ini dapat menyalakan semangat belajar ratusan anak di Kabupaten Gresik.',
  volunteer_requirements TEXT[] NOT NULL DEFAULT ARRAY[
    'Memiliki kepedulian terhadap dunia pendidikan dan sosial di Kabupaten Gresik.',
    'Berusia minimal 17 tahun (mahasiswa, guru, profesional, maupun masyarakat umum).',
    'Berkomitmen mengikuti pembekalan dan jadwal kegiatan yang disepakati.',
    'Mampu bekerja sama dalam tim serta bersikap ramah terhadap anak-anak.'
  ],
  volunteer_benefits TEXT[] NOT NULL DEFAULT ARRAY[
    'Pengalaman langsung mengajar dan mendampingi siswa di berbagai kecamatan Gresik.',
    'Jejaring relawan lintas profesi dan komunitas penggerak pendidikan.',
    'Pelatihan kapasitas diri, public speaking, dan manajemen kegiatan sosial.',
    'Sertifikat resmi keaktifan relawan dari Gresik Mengajar.'
  ],
  partnership_page_title TEXT NOT NULL DEFAULT 'Kemitraan & Kolaborasi Strategis',
  partnership_page_subtitle TEXT NOT NULL DEFAULT 'Gresik Mengajar membuka ruang kolaborasi bersama sekolah, pemerintah daerah, dunia usaha (CSR), dan lembaga sosial untuk memperluas dampak pendidikan di Kabupaten Gresik.',
  faqs JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================================================
-- 10B. TESTIMONIALS (Suara Relawan & Mitra)
-- ============================================================================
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

INSERT INTO public.website_settings (site_name)
SELECT 'GRESIK MENGAJAR'
WHERE NOT EXISTS (SELECT 1 FROM public.website_settings);

-- ============================================================================
-- 11. AUTOMATIC UPDATED_AT TRIGGER
-- ============================================================================
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DO $$
DECLARE
  tbl TEXT;
BEGIN
  FOR tbl IN
    SELECT unnest(ARRAY[
      'admin_users', 'profiles', 'organizational_members', 'programs',
      'news_categories', 'news', 'gallery_albums', 'galleries',
      'volunteers', 'partnerships', 'contact_messages', 'website_settings', 'testimonials'
    ])
  LOOP
    EXECUTE format('DROP TRIGGER IF EXISTS trg_updated_at_%I ON public.%I;', tbl, tbl);
    EXECUTE format('CREATE TRIGGER trg_updated_at_%I BEFORE UPDATE ON public.%I FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();', tbl, tbl);
  END LOOP;
END;
$$;

-- ============================================================================
-- 12. ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.organizational_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.programs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.news_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.news ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gallery_albums ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.galleries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.volunteers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.partnerships ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.website_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.testimonials ENABLE ROW LEVEL SECURITY;

-- ADMIN_USERS: hanya super admin yang boleh membaca/mengelola
CREATE POLICY "Super admin full access on admin_users"
  ON public.admin_users FOR ALL
  USING (public.is_super_admin())
  WITH CHECK (public.is_super_admin());

-- PROFILES: publik baca, super admin kelola
CREATE POLICY "Public read profiles"
  ON public.profiles FOR SELECT USING (true);
CREATE POLICY "Super admin write profiles"
  ON public.profiles FOR ALL
  USING (public.is_super_admin())
  WITH CHECK (public.is_super_admin());

-- ORGANIZATIONAL_MEMBERS: publik baca yang aktif, super admin kelola semua
CREATE POLICY "Public read active members"
  ON public.organizational_members FOR SELECT USING (is_active = true OR public.is_super_admin());
CREATE POLICY "Super admin write members"
  ON public.organizational_members FOR ALL
  USING (public.is_super_admin())
  WITH CHECK (public.is_super_admin());

-- PROGRAMS: publik baca non-draft, super admin kelola semua
CREATE POLICY "Public read published programs"
  ON public.programs FOR SELECT USING (status <> 'draft' OR public.is_super_admin());
CREATE POLICY "Super admin write programs"
  ON public.programs FOR ALL
  USING (public.is_super_admin())
  WITH CHECK (public.is_super_admin());

-- NEWS_CATEGORIES: publik baca, super admin kelola
CREATE POLICY "Public read news categories"
  ON public.news_categories FOR SELECT USING (true);
CREATE POLICY "Super admin write news categories"
  ON public.news_categories FOR ALL
  USING (public.is_super_admin())
  WITH CHECK (public.is_super_admin());

-- NEWS: publik baca yang published & sudah waktunya, super admin kelola semua
CREATE POLICY "Public read published news"
  ON public.news FOR SELECT
  USING (
    (status = 'published' AND (published_at IS NULL OR published_at <= now()))
    OR (status = 'scheduled' AND published_at <= now())
    OR public.is_super_admin()
  );
CREATE POLICY "Super admin write news"
  ON public.news FOR ALL
  USING (public.is_super_admin())
  WITH CHECK (public.is_super_admin());

-- GALLERY_ALBUMS & GALLERIES: publik baca, super admin kelola
CREATE POLICY "Public read gallery albums"
  ON public.gallery_albums FOR SELECT USING (true);
CREATE POLICY "Super admin write gallery albums"
  ON public.gallery_albums FOR ALL
  USING (public.is_super_admin())
  WITH CHECK (public.is_super_admin());

CREATE POLICY "Public read galleries"
  ON public.galleries FOR SELECT USING (true);
CREATE POLICY "Super admin write galleries"
  ON public.galleries FOR ALL
  USING (public.is_super_admin())
  WITH CHECK (public.is_super_admin());

-- VOLUNTEERS: publik hanya boleh INSERT pendaftaran baru (status wajib pending), admin kelola semua
CREATE POLICY "Public insert volunteer registration"
  ON public.volunteers FOR INSERT
  WITH CHECK (status = 'pending');
CREATE POLICY "Super admin full access volunteers"
  ON public.volunteers FOR ALL
  USING (public.is_super_admin())
  WITH CHECK (public.is_super_admin());

-- PARTNERSHIPS: publik baca yang active & boleh INSERT pengajuan pending, admin kelola semua
CREATE POLICY "Public read active partnerships"
  ON public.partnerships FOR SELECT
  USING (status = 'active' OR public.is_super_admin());
CREATE POLICY "Public insert partnership proposal"
  ON public.partnerships FOR INSERT
  WITH CHECK (status = 'pending');
CREATE POLICY "Super admin write partnerships"
  ON public.partnerships FOR ALL
  USING (public.is_super_admin())
  WITH CHECK (public.is_super_admin());

-- CONTACT_MESSAGES: publik hanya boleh INSERT pesan baru, admin kelola semua
CREATE POLICY "Public insert contact message"
  ON public.contact_messages FOR INSERT
  WITH CHECK (status = 'unread');
CREATE POLICY "Super admin full access contact messages"
  ON public.contact_messages FOR ALL
  USING (public.is_super_admin())
  WITH CHECK (public.is_super_admin());

-- WEBSITE_SETTINGS: publik baca, super admin kelola
CREATE POLICY "Public read website settings"
  ON public.website_settings FOR SELECT USING (true);
CREATE POLICY "Super admin write website settings"
  ON public.website_settings FOR ALL
  USING (public.is_super_admin())
  WITH CHECK (public.is_super_admin());

-- TESTIMONIALS: publik baca yang aktif, super admin kelola semua
CREATE POLICY "Public read active testimonials"
  ON public.testimonials FOR SELECT
  USING (is_active = true OR public.is_super_admin());
CREATE POLICY "Super admin write testimonials"
  ON public.testimonials FOR ALL
  USING (public.is_super_admin())
  WITH CHECK (public.is_super_admin());

-- ============================================================================
-- 13. SUPABASE STORAGE BUCKET (media)
-- ============================================================================
INSERT INTO storage.buckets (id, name, public)
VALUES ('media', 'media', true)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Public read media bucket"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'media');

CREATE POLICY "Super admin upload media"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'media' AND public.is_super_admin());

CREATE POLICY "Super admin update media"
  ON storage.objects FOR UPDATE
  USING (bucket_id = 'media' AND public.is_super_admin());

CREATE POLICY "Super admin delete media"
  ON storage.objects FOR DELETE
  USING (bucket_id = 'media' AND public.is_super_admin());
