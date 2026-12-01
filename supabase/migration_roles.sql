-- ============================================================================
-- MIGRATION: ROLE KONTRIBUTOR & PENGURUS + RBAC RLS POLICIES
-- Jalankan di Supabase SQL Editor untuk mengaktifkan manajemen role user.
-- ============================================================================

-- 1. Perluas constraint role pada admin_users
ALTER TABLE public.admin_users
  DROP CONSTRAINT IF EXISTS admin_users_role_check;

ALTER TABLE public.admin_users
  ADD CONSTRAINT admin_users_role_check
  CHECK (role IN ('super_admin', 'kontributor', 'pengurus'));

-- 2. Helper function untuk membaca role staf aktif dari JWT email
CREATE OR REPLACE FUNCTION public.get_staff_role()
RETURNS TEXT
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT CASE
    WHEN lower(coalesce(auth.jwt() ->> 'email', '')) = 'husnuzzuhad0@gmail.com' THEN 'super_admin'
    ELSE (
      SELECT role
      FROM public.admin_users
      WHERE lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
        AND is_active = true
      LIMIT 1
    )
  END;
$$;

CREATE OR REPLACE FUNCTION public.is_active_staff()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT public.get_staff_role() IS NOT NULL;
$$;

-- 3. Izinkan staf aktif membaca baris profilnya sendiri di admin_users
DROP POLICY IF EXISTS "Super admin full access on admin_users" ON public.admin_users;
CREATE POLICY "Super admin full access on admin_users"
  ON public.admin_users FOR ALL
  USING (public.is_super_admin())
  WITH CHECK (public.is_super_admin());

DROP POLICY IF EXISTS "Staff read own admin_users row" ON public.admin_users;
CREATE POLICY "Staff read own admin_users row"
  ON public.admin_users FOR SELECT
  USING (lower(email) = lower(coalesce(auth.jwt() ->> 'email', '')));

-- 4. RLS untuk KONTRIBUTOR (Berita & Dokumentasi) + Super Admin
DROP POLICY IF EXISTS "Super admin write news categories" ON public.news_categories;
CREATE POLICY "Staff write news categories"
  ON public.news_categories FOR ALL
  USING (public.get_staff_role() IN ('super_admin', 'kontributor'))
  WITH CHECK (public.get_staff_role() IN ('super_admin', 'kontributor'));

DROP POLICY IF EXISTS "Public read published news" ON public.news;
CREATE POLICY "Public read published news"
  ON public.news FOR SELECT
  USING (
    (status = 'published' AND (published_at IS NULL OR published_at <= now()))
    OR (status = 'scheduled' AND published_at <= now())
    OR public.get_staff_role() IN ('super_admin', 'kontributor')
  );

DROP POLICY IF EXISTS "Super admin write news" ON public.news;
CREATE POLICY "Staff write news"
  ON public.news FOR ALL
  USING (public.get_staff_role() IN ('super_admin', 'kontributor'))
  WITH CHECK (public.get_staff_role() IN ('super_admin', 'kontributor'));

DROP POLICY IF EXISTS "Super admin write gallery albums" ON public.gallery_albums;
CREATE POLICY "Staff write gallery albums"
  ON public.gallery_albums FOR ALL
  USING (public.get_staff_role() IN ('super_admin', 'kontributor'))
  WITH CHECK (public.get_staff_role() IN ('super_admin', 'kontributor'));

DROP POLICY IF EXISTS "Super admin write galleries" ON public.galleries;
CREATE POLICY "Staff write galleries"
  ON public.galleries FOR ALL
  USING (public.get_staff_role() IN ('super_admin', 'kontributor'))
  WITH CHECK (public.get_staff_role() IN ('super_admin', 'kontributor'));

-- 5. RLS untuk PENGURUS (Program & Kemitraan) + Super Admin
DROP POLICY IF EXISTS "Public read published programs" ON public.programs;
CREATE POLICY "Public read published programs"
  ON public.programs FOR SELECT
  USING (status <> 'draft' OR public.get_staff_role() IN ('super_admin', 'pengurus'));

DROP POLICY IF EXISTS "Super admin write programs" ON public.programs;
CREATE POLICY "Staff write programs"
  ON public.programs FOR ALL
  USING (public.get_staff_role() IN ('super_admin', 'pengurus'))
  WITH CHECK (public.get_staff_role() IN ('super_admin', 'pengurus'));

DROP POLICY IF EXISTS "Public read active partnerships" ON public.partnerships;
CREATE POLICY "Public read active partnerships"
  ON public.partnerships FOR SELECT
  USING (status = 'active' OR public.get_staff_role() IN ('super_admin', 'pengurus'));

DROP POLICY IF EXISTS "Super admin write partnerships" ON public.partnerships;
CREATE POLICY "Staff write partnerships"
  ON public.partnerships FOR ALL
  USING (public.get_staff_role() IN ('super_admin', 'pengurus'))
  WITH CHECK (public.get_staff_role() IN ('super_admin', 'pengurus'));

-- 6. Storage media: izinkan semua staf aktif (super_admin, kontributor, pengurus) upload media
DROP POLICY IF EXISTS "Super admin upload media" ON storage.objects;
CREATE POLICY "Staff upload media"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'media' AND public.is_active_staff());

DROP POLICY IF EXISTS "Super admin update media" ON storage.objects;
CREATE POLICY "Staff update media"
  ON storage.objects FOR UPDATE
  USING (bucket_id = 'media' AND public.is_active_staff());

DROP POLICY IF EXISTS "Super admin delete media" ON storage.objects;
CREATE POLICY "Staff delete media"
  ON storage.objects FOR DELETE
  USING (bucket_id = 'media' AND public.is_active_staff());

NOTIFY pgrst, 'reload schema';
