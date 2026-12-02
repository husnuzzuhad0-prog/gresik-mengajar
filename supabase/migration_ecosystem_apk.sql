-- ============================================================================
-- MIGRATION: KONTROL EKOSISTEM PENUH SUPER ADMIN & PENGATURAN DOWNLOAD APK
-- ============================================================================

ALTER TABLE public.website_settings
  ADD COLUMN IF NOT EXISTS cta_primary_text TEXT NOT NULL DEFAULT 'Kenali Kami',
  ADD COLUMN IF NOT EXISTS cta_secondary_text TEXT NOT NULL DEFAULT 'Lihat Program',
  ADD COLUMN IF NOT EXISTS cta_volunteer_text TEXT NOT NULL DEFAULT 'Bergabung Menjadi Relawan',
  ADD COLUMN IF NOT EXISTS show_stats_section BOOLEAN NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS show_programs_section BOOLEAN NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS show_news_section BOOLEAN NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS show_gallery_section BOOLEAN NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS show_testimonials_section BOOLEAN NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS show_faq_section BOOLEAN NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS show_collab_section BOOLEAN NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS apk_enabled BOOLEAN NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS apk_download_url TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS apk_version TEXT NOT NULL DEFAULT '1.0.0',
  ADD COLUMN IF NOT EXISTS apk_size TEXT NOT NULL DEFAULT '12 MB',
  ADD COLUMN IF NOT EXISTS apk_release_notes TEXT NOT NULL DEFAULT 'Rilis perdana aplikasi mobile Gresik Mengajar untuk akses berita, program, jadwal, dan Ruang Relawan langsung dari ponsel Android.';

NOTIFY pgrst, 'reload schema';
