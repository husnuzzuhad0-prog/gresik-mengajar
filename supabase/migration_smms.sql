-- ============================================================================
-- MIGRATION: SOCIAL MEDIA MANAGEMENT SYSTEM (SMMS)
-- TikTok, Instagram, Facebook, YouTube
-- ============================================================================

-- 1. Tabel Akun Media Sosial Terhubung
CREATE TABLE IF NOT EXISTS public.social_accounts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  platform TEXT NOT NULL CHECK (platform IN ('tiktok', 'instagram', 'facebook', 'youtube')),
  account_name TEXT NOT NULL,
  account_handle TEXT NOT NULL,
  account_email TEXT,
  status TEXT NOT NULL DEFAULT 'connected' CHECK (status IN ('connected', 'pending_oauth', 'disconnected')),
  webhook_url TEXT,
  followers_count INT NOT NULL DEFAULT 0,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.social_accounts ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Staff read social accounts" ON public.social_accounts;
CREATE POLICY "Staff read social accounts"
  ON public.social_accounts FOR SELECT
  USING (public.is_active_staff());

DROP POLICY IF EXISTS "Super admin write social accounts" ON public.social_accounts;
CREATE POLICY "Super admin write social accounts"
  ON public.social_accounts FOR ALL
  USING (public.is_super_admin())
  WITH CHECK (public.is_super_admin());

DROP TRIGGER IF EXISTS trg_updated_at_social_accounts ON public.social_accounts;
CREATE TRIGGER trg_updated_at_social_accounts
  BEFORE UPDATE ON public.social_accounts
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- 2. Tabel Konten & Jadwal Media Sosial (SMMS)
CREATE TABLE IF NOT EXISTS public.social_posts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  caption TEXT NOT NULL,
  hashtags TEXT NOT NULL DEFAULT '',
  media_urls TEXT[] NOT NULL DEFAULT '{}',
  media_type TEXT NOT NULL DEFAULT 'image' CHECK (media_type IN ('image', 'video', 'carousel')),
  platforms TEXT[] NOT NULL DEFAULT '{}',
  scheduled_at TIMESTAMPTZ,
  published_at TIMESTAMPTZ,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'pending_approval', 'approved', 'scheduled', 'published', 'failed')),
  approval_notes TEXT,
  created_by_email TEXT,
  approved_by_email TEXT,
  reach_count INT NOT NULL DEFAULT 0,
  likes_count INT NOT NULL DEFAULT 0,
  comments_count INT NOT NULL DEFAULT 0,
  shares_count INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.social_posts ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Staff read social posts" ON public.social_posts;
CREATE POLICY "Staff read social posts"
  ON public.social_posts FOR SELECT
  USING (public.is_active_staff());

DROP POLICY IF EXISTS "Staff insert social posts" ON public.social_posts;
CREATE POLICY "Staff insert social posts"
  ON public.social_posts FOR INSERT
  WITH CHECK (public.is_active_staff());

DROP POLICY IF EXISTS "Staff update social posts" ON public.social_posts;
CREATE POLICY "Staff update social posts"
  ON public.social_posts FOR UPDATE
  USING (public.is_active_staff())
  WITH CHECK (public.is_active_staff());

DROP POLICY IF EXISTS "Super admin delete social posts" ON public.social_posts;
CREATE POLICY "Super admin delete social posts"
  ON public.social_posts FOR DELETE
  USING (public.is_super_admin());

DROP TRIGGER IF EXISTS trg_updated_at_social_posts ON public.social_posts;
CREATE TRIGGER trg_updated_at_social_posts
  BEFORE UPDATE ON public.social_posts
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- Seed 4 akun platform default (tanpa password, siap dihubungkan OAuth/Webhook)
INSERT INTO public.social_accounts (platform, account_name, account_handle, account_email, status, notes)
SELECT 'tiktok', 'Gresik Mengajar Official', '@gresikmengajar', 'mengajar@gmail.com', 'pending_oauth', 'Hubungkan via TikTok Content Posting API / Webhook'
WHERE NOT EXISTS (SELECT 1 FROM public.social_accounts WHERE platform = 'tiktok');

INSERT INTO public.social_accounts (platform, account_name, account_handle, account_email, status, notes)
SELECT 'instagram', 'Gresik Mengajar', '@gresikmengajar', 'gresikmengajar@gmail.com', 'pending_oauth', 'Hubungkan via Meta Graph API / Webhook'
WHERE NOT EXISTS (SELECT 1 FROM public.social_accounts WHERE platform = 'instagram');

INSERT INTO public.social_accounts (platform, account_name, account_handle, account_email, status, notes)
SELECT 'facebook', 'Gresik Mengajar', 'Gresik Mengajar Official', 'gresikmengajar@gmail.com', 'pending_oauth', 'Hubungkan via Meta Pages API / Webhook'
WHERE NOT EXISTS (SELECT 1 FROM public.social_accounts WHERE platform = 'facebook');

INSERT INTO public.social_accounts (platform, account_name, account_handle, account_email, status, notes)
SELECT 'youtube', 'Gresik Mengajar Channel', '@gresikmengajar', 'gresikmengajar@gmail.com', 'pending_oauth', 'Hubungkan via YouTube Data API v3 / Webhook'
WHERE NOT EXISTS (SELECT 1 FROM public.social_accounts WHERE platform = 'youtube');

NOTIFY pgrst, 'reload schema';
