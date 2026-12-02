-- ============================================================================
-- GRESIK MENGAJAR - DIGITAL ORGANIZATION MANAGEMENT SYSTEM (DOMS) MIGRATION
-- Terintegrasi dengan skema awal tanpa menghapus data yang sudah ada.
-- ============================================================================

-- 1. USER ACCOUNTS (Identitas Akun Terpusat, Primary Role & Active Role)
CREATE TABLE IF NOT EXISTS public.user_accounts (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username TEXT UNIQUE NOT NULL,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL DEFAULT '',
  primary_role TEXT NOT NULL DEFAULT 'relawan' CHECK (primary_role IN ('super_admin', 'pengurus', 'kontributor', 'relawan')),
  active_role TEXT NOT NULL DEFAULT 'relawan' CHECK (active_role IN ('super_admin', 'pengurus', 'kontributor', 'relawan')),
  account_status TEXT NOT NULL DEFAULT 'active' CHECK (account_status IN ('active', 'restricted', 'suspended')),
  is_online BOOLEAN NOT NULL DEFAULT false,
  last_seen_at TIMESTAMPTZ DEFAULT now(),
  privacy_show_online BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Helper: cek role efektif user yang login
CREATE OR REPLACE FUNCTION public.get_doms_role()
RETURNS TEXT
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT CASE
    WHEN lower(coalesce(auth.jwt() ->> 'email', '')) = 'husnuzzuhad0@gmail.com' THEN 'super_admin'
    ELSE coalesce(
      (SELECT active_role FROM public.user_accounts WHERE id = auth.uid() AND account_status = 'active'),
      (SELECT role FROM public.admin_users WHERE lower(email) = lower(coalesce(auth.jwt() ->> 'email', '')) AND is_active = true LIMIT 1)
    )
  END;
$$;

CREATE OR REPLACE FUNCTION public.is_pengurus_or_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT public.get_doms_role() IN ('super_admin', 'pengurus');
$$;

-- 2. DIVISIONS
CREATE TABLE IF NOT EXISTS public.divisions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT UNIQUE NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  description TEXT DEFAULT '',
  coordinator_name TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

INSERT INTO public.divisions (name, slug, description) VALUES
  ('Pendidikan & Kurikulum', 'pendidikan-kurikulum', 'Merancang materi ajar, kelas inspirasi, dan pendampingan literasi.'),
  ('Kerelawanan & SDM', 'kerelawanan-sdm', 'Mengelola rekrutmen, pembekalan, dan pengembangan kapasitas relawan.'),
  ('Media, Dokumentasi & Publikasi', 'media-publikasi', 'Dokumentasi foto/video, penulisan berita, dan pengelolaan media sosial.'),
  ('Kemitraan & Pengabdian Sosial', 'kemitraan-sosial', 'Menjalin kerja sama dengan sekolah, pemerintah, CSR, dan aksi sosial.')
ON CONFLICT (slug) DO NOTHING;

-- 3. VOLUNTEER ID SEQUENCES & ATOMIC GENERATOR (GM-2026-0001)
CREATE TABLE IF NOT EXISTS public.volunteer_id_sequences (
  year INT PRIMARY KEY,
  last_number INT NOT NULL DEFAULT 0
);

CREATE OR REPLACE FUNCTION public.generate_volunteer_id(p_year INT DEFAULT EXTRACT(YEAR FROM now())::INT)
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_seq INT;
BEGIN
  INSERT INTO public.volunteer_id_sequences (year, last_number)
  VALUES (p_year, 1)
  ON CONFLICT (year)
  DO UPDATE SET last_number = public.volunteer_id_sequences.last_number + 1
  RETURNING last_number INTO v_seq;

  RETURN 'GM-' || p_year::TEXT || '-' || lpad(v_seq::TEXT, 4, '0');
END;
$$;

-- 4. VOLUNTEER PROFILES, EDUCATIONS, EXPERIENCES, STATUS HISTORIES
CREATE TABLE IF NOT EXISTS public.volunteer_profiles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID UNIQUE REFERENCES public.user_accounts(id) ON DELETE CASCADE,
  volunteer_code TEXT UNIQUE,
  full_name TEXT NOT NULL,
  birth_place TEXT NOT NULL DEFAULT '',
  birth_date DATE,
  gender TEXT NOT NULL DEFAULT 'Laki-laki',
  address TEXT NOT NULL DEFAULT '',
  whatsapp TEXT NOT NULL DEFAULT '',
  email TEXT NOT NULL,
  institution TEXT NOT NULL DEFAULT '',
  skills TEXT NOT NULL DEFAULT '',
  interests TEXT NOT NULL DEFAULT '',
  education_experience TEXT NOT NULL DEFAULT '',
  social_experience TEXT NOT NULL DEFAULT '',
  empowerment_experience TEXT NOT NULL DEFAULT '',
  preferred_division TEXT NOT NULL DEFAULT '',
  motivation_reason TEXT NOT NULL DEFAULT '',
  motivation_contribution TEXT NOT NULL DEFAULT '',
  motivation_experience TEXT NOT NULL DEFAULT '',
  motivation_expectation TEXT NOT NULL DEFAULT '',
  photo_url TEXT,
  cv_url TEXT,
  certificate_url TEXT,
  agreed_policy BOOLEAN NOT NULL DEFAULT false,
  agreed_ethics BOOLEAN NOT NULL DEFAULT false,
  agreed_data_accuracy BOOLEAN NOT NULL DEFAULT false,
  agreed_privacy BOOLEAN NOT NULL DEFAULT false,
  agreed_public_directory BOOLEAN NOT NULL DEFAULT false,
  show_institution_public BOOLEAN NOT NULL DEFAULT true,
  show_division_public BOOLEAN NOT NULL DEFAULT true,
  verification_status TEXT NOT NULL DEFAULT 'pending' CHECK (verification_status IN ('pending', 'approved', 'rejected')),
  membership_status TEXT NOT NULL DEFAULT 'inactive' CHECK (membership_status IN ('active', 'inactive')),
  division_id UUID REFERENCES public.divisions(id) ON DELETE SET NULL,
  verified_by UUID REFERENCES public.user_accounts(id) ON DELETE SET NULL,
  verified_at TIMESTAMPTZ,
  joined_at TIMESTAMPTZ,
  admin_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.volunteer_educations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  volunteer_id UUID NOT NULL REFERENCES public.volunteer_profiles(id) ON DELETE CASCADE,
  level TEXT NOT NULL,
  institution_name TEXT NOT NULL,
  major TEXT NOT NULL DEFAULT '',
  start_year TEXT NOT NULL DEFAULT '',
  end_year TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.volunteer_experiences (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  volunteer_id UUID NOT NULL REFERENCES public.volunteer_profiles(id) ON DELETE CASCADE,
  organization_name TEXT NOT NULL,
  position TEXT NOT NULL DEFAULT '',
  period TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.volunteer_status_histories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  volunteer_id UUID NOT NULL REFERENCES public.volunteer_profiles(id) ON DELETE CASCADE,
  changed_by_user_id UUID REFERENCES public.user_accounts(id) ON DELETE SET NULL,
  changed_by_email TEXT NOT NULL,
  previous_verification_status TEXT,
  new_verification_status TEXT,
  previous_membership_status TEXT,
  new_membership_status TEXT,
  previous_account_status TEXT,
  new_account_status TEXT,
  reason TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 5. EXTEND PROGRAMS & ADD PROGRAM PARTICIPANTS
ALTER TABLE public.programs
  ADD COLUMN IF NOT EXISTS background TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS coordinator_name TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS division_id UUID REFERENCES public.divisions(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS volunteer_quota INT DEFAULT 0,
  ADD COLUMN IF NOT EXISTS program_phase TEXT DEFAULT 'berjalan' CHECK (program_phase IN ('perencanaan', 'dibuka', 'berjalan', 'selesai', 'ditunda'));

CREATE TABLE IF NOT EXISTS public.program_participants (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  program_id UUID NOT NULL REFERENCES public.programs(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.user_accounts(id) ON DELETE CASCADE,
  role_in_program TEXT NOT NULL DEFAULT 'pelaksana' CHECK (role_in_program IN ('peserta', 'pelaksana')),
  status TEXT NOT NULL DEFAULT 'registered' CHECK (status IN ('registered', 'confirmed', 'completed')),
  notes TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(program_id, user_id)
);

-- 6. ACTIVITY SCHEDULES & VOLUNTEER ATTENDANCE
CREATE TABLE IF NOT EXISTS public.activity_schedules (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  program_id UUID REFERENCES public.programs(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  description TEXT DEFAULT '',
  event_date DATE NOT NULL,
  start_time TEXT NOT NULL DEFAULT '08:00',
  end_time TEXT NOT NULL DEFAULT '11:00',
  location TEXT NOT NULL DEFAULT 'Kabupaten Gresik',
  pic_name TEXT NOT NULL DEFAULT '',
  assigned_user_ids UUID[] NOT NULL DEFAULT '{}',
  status TEXT NOT NULL DEFAULT 'upcoming' CHECK (status IN ('upcoming', 'ongoing', 'completed', 'cancelled')),
  created_by UUID REFERENCES public.user_accounts(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.volunteer_attendance (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  schedule_id UUID NOT NULL REFERENCES public.activity_schedules(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.user_accounts(id) ON DELETE CASCADE,
  confirmation_status TEXT NOT NULL DEFAULT 'pending' CHECK (confirmation_status IN ('pending', 'attending', 'absent')),
  attendance_status TEXT NOT NULL DEFAULT 'present' CHECK (attendance_status IN ('present', 'absent', 'excused')),
  service_hours NUMERIC(5,1) NOT NULL DEFAULT 0,
  notes TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(schedule_id, user_id)
);

-- 7. WORK PLANS (RENCANA KERJA ORGANISASI)
CREATE TABLE IF NOT EXISTS public.work_plans (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  background TEXT NOT NULL DEFAULT '',
  objectives TEXT NOT NULL DEFAULT '',
  target_audience TEXT NOT NULL DEFAULT '',
  success_indicators TEXT NOT NULL DEFAULT '',
  stages_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  schedule_text TEXT NOT NULL DEFAULT '',
  pic_name TEXT NOT NULL DEFAULT '',
  division_id UUID REFERENCES public.divisions(id) ON DELETE SET NULL,
  resource_needs TEXT NOT NULL DEFAULT '',
  beneficiary_target TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'pending_approval', 'approved', 'ready', 'in_progress', 'completed', 'postponed')),
  progress_percent INT NOT NULL DEFAULT 0 CHECK (progress_percent >= 0 AND progress_percent <= 100),
  allow_comments BOOLEAN NOT NULL DEFAULT true,
  created_by UUID REFERENCES public.user_accounts(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.work_plan_comments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  work_plan_id UUID NOT NULL REFERENCES public.work_plans(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.user_accounts(id) ON DELETE CASCADE,
  author_name TEXT NOT NULL,
  comment TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 8. RUANG RELAWAN: GRUP CHAT, PESAN PRIBADI, NOTIFIKASI, PENGUMUMAN
CREATE TABLE IF NOT EXISTS public.chat_groups (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  description TEXT DEFAULT '',
  group_type TEXT NOT NULL DEFAULT 'umum' CHECK (group_type IN ('umum', 'koordinasi', 'pendidikan', 'divisi', 'khusus')),
  division_id UUID REFERENCES public.divisions(id) ON DELETE SET NULL,
  created_by UUID REFERENCES public.user_accounts(id) ON DELETE SET NULL,
  is_archived BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

INSERT INTO public.chat_groups (name, description, group_type)
SELECT 'Grup Umum Relawan Gresik Mengajar', 'Ruang silaturahmi dan informasi umum seluruh relawan aktif.', 'umum'
WHERE NOT EXISTS (SELECT 1 FROM public.chat_groups WHERE group_type = 'umum');

INSERT INTO public.chat_groups (name, description, group_type)
SELECT 'Koordinasi Kegiatan Lapangan', 'Koordinasi teknis sebelum dan sesudah pelaksanaan program.', 'koordinasi'
WHERE NOT EXISTS (SELECT 1 FROM public.chat_groups WHERE group_type = 'koordinasi');

INSERT INTO public.chat_groups (name, description, group_type)
SELECT 'Diskusi Pendidikan & Kurikulum', 'Berbagi metode ajar, modul literasi, dan inovasi pembelajaran.', 'pendidikan'
WHERE NOT EXISTS (SELECT 1 FROM public.chat_groups WHERE group_type = 'pendidikan');

CREATE TABLE IF NOT EXISTS public.chat_group_members (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  group_id UUID NOT NULL REFERENCES public.chat_groups(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.user_accounts(id) ON DELETE CASCADE,
  role TEXT NOT NULL DEFAULT 'member' CHECK (role IN ('admin', 'member')),
  joined_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(group_id, user_id)
);

CREATE TABLE IF NOT EXISTS public.conversations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  participant_one UUID NOT NULL REFERENCES public.user_accounts(id) ON DELETE CASCADE,
  participant_two UUID NOT NULL REFERENCES public.user_accounts(id) ON DELETE CASCADE,
  is_archived_one BOOLEAN NOT NULL DEFAULT false,
  is_archived_two BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(participant_one, participant_two)
);

CREATE TABLE IF NOT EXISTS public.messages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  group_id UUID REFERENCES public.chat_groups(id) ON DELETE CASCADE,
  conversation_id UUID REFERENCES public.conversations(id) ON DELETE CASCADE,
  sender_id UUID NOT NULL REFERENCES public.user_accounts(id) ON DELETE CASCADE,
  sender_name TEXT NOT NULL,
  content TEXT NOT NULL DEFAULT '',
  attachment_url TEXT,
  attachment_name TEXT,
  attachment_type TEXT,
  reply_to_id UUID REFERENCES public.messages(id) ON DELETE SET NULL,
  forwarded_from TEXT,
  mentioned_usernames TEXT[] NOT NULL DEFAULT '{}',
  is_deleted BOOLEAN NOT NULL DEFAULT false,
  read_by UUID[] NOT NULL DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_messages_group_created ON public.messages(group_id, created_at ASC);
CREATE INDEX IF NOT EXISTS idx_messages_conv_created ON public.messages(conversation_id, created_at ASC);

CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.user_accounts(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  notif_type TEXT NOT NULL DEFAULT 'info',
  link_url TEXT,
  is_read BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.announcements (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  target_role TEXT NOT NULL DEFAULT 'all' CHECK (target_role IN ('all', 'pengurus', 'kontributor', 'relawan')),
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  created_by UUID REFERENCES public.user_accounts(id) ON DELETE SET NULL,
  author_name TEXT NOT NULL DEFAULT 'Pengurus Gresik Mengajar',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 9. CONTRIBUTION HISTORIES, CERTIFICATES & AUDIT LOGS
CREATE TABLE IF NOT EXISTS public.contribution_histories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.user_accounts(id) ON DELETE CASCADE,
  program_id UUID REFERENCES public.programs(id) ON DELETE SET NULL,
  schedule_id UUID REFERENCES public.activity_schedules(id) ON DELETE SET NULL,
  activity_name TEXT NOT NULL,
  activity_date DATE NOT NULL DEFAULT CURRENT_DATE,
  role_position TEXT NOT NULL DEFAULT 'Relawan Pengajar',
  attendance TEXT NOT NULL DEFAULT 'Hadir',
  service_hours NUMERIC(5,1) NOT NULL DEFAULT 2,
  documentation_url TEXT,
  evaluation TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.certificates (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.user_accounts(id) ON DELETE CASCADE,
  program_id UUID REFERENCES public.programs(id) ON DELETE SET NULL,
  certificate_code TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  recipient_name TEXT NOT NULL,
  volunteer_code TEXT,
  service_hours NUMERIC(5,1) NOT NULL DEFAULT 0,
  issued_at DATE NOT NULL DEFAULT CURRENT_DATE,
  issued_by TEXT NOT NULL DEFAULT 'Pengurus Gresik Mengajar',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.activity_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  actor_user_id UUID REFERENCES public.user_accounts(id) ON DELETE SET NULL,
  actor_email TEXT NOT NULL,
  action TEXT NOT NULL,
  target_table TEXT,
  target_id TEXT,
  details JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 10. RLS POLICIES UNTUK TABEL DOMS
ALTER TABLE public.user_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.divisions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.volunteer_id_sequences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.volunteer_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.volunteer_educations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.volunteer_experiences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.volunteer_status_histories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.program_participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activity_schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.volunteer_attendance ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.work_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.work_plan_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chat_groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chat_group_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.announcements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contribution_histories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.certificates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activity_logs ENABLE ROW LEVEL SECURITY;

-- USER_ACCOUNTS
CREATE POLICY "Users read own or active staff directory" ON public.user_accounts
  FOR SELECT USING (id = auth.uid() OR public.is_pengurus_or_admin() OR account_status = 'active');
CREATE POLICY "Users update own profile" ON public.user_accounts
  FOR UPDATE USING (id = auth.uid() OR public.is_pengurus_or_admin());
CREATE POLICY "Super admin and registration insert user_accounts" ON public.user_accounts
  FOR INSERT WITH CHECK (id = auth.uid() OR public.is_super_admin());

-- DIVISIONS
CREATE POLICY "Public read divisions" ON public.divisions FOR SELECT USING (true);
CREATE POLICY "Pengurus write divisions" ON public.divisions FOR ALL
  USING (public.is_pengurus_or_admin()) WITH CHECK (public.is_pengurus_or_admin());

-- VOLUNTEER_PROFILES (Publik HANYA baca relawan aktif dengan persetujuan publikasi; user baca milik sendiri; pengurus baca semua)
CREATE POLICY "Read volunteer profiles scoped" ON public.volunteer_profiles
  FOR SELECT USING (
    user_id = auth.uid()
    OR public.is_pengurus_or_admin()
    OR (verification_status = 'approved' AND membership_status = 'active' AND agreed_public_directory = true)
  );
CREATE POLICY "Insert own volunteer profile" ON public.volunteer_profiles
  FOR INSERT WITH CHECK (user_id = auth.uid() OR public.is_pengurus_or_admin());
CREATE POLICY "Update volunteer profile scoped" ON public.volunteer_profiles
  FOR UPDATE USING (user_id = auth.uid() OR public.is_pengurus_or_admin());

CREATE POLICY "Read/Write own educations" ON public.volunteer_educations FOR ALL
  USING (EXISTS (SELECT 1 FROM public.volunteer_profiles vp WHERE vp.id = volunteer_id AND (vp.user_id = auth.uid() OR public.is_pengurus_or_admin())))
  WITH CHECK (EXISTS (SELECT 1 FROM public.volunteer_profiles vp WHERE vp.id = volunteer_id AND (vp.user_id = auth.uid() OR public.is_pengurus_or_admin())));

CREATE POLICY "Read/Write own experiences" ON public.volunteer_experiences FOR ALL
  USING (EXISTS (SELECT 1 FROM public.volunteer_profiles vp WHERE vp.id = volunteer_id AND (vp.user_id = auth.uid() OR public.is_pengurus_or_admin())))
  WITH CHECK (EXISTS (SELECT 1 FROM public.volunteer_profiles vp WHERE vp.id = volunteer_id AND (vp.user_id = auth.uid() OR public.is_pengurus_or_admin())));

CREATE POLICY "Pengurus read/write status histories" ON public.volunteer_status_histories FOR ALL
  USING (public.is_pengurus_or_admin()) WITH CHECK (public.is_pengurus_or_admin());

-- PROGRAMS & PARTICIPANTS
CREATE POLICY "Authenticated read/join program_participants" ON public.program_participants FOR SELECT USING (auth.uid() IS NOT NULL);
CREATE POLICY "Users join programs" ON public.program_participants FOR INSERT WITH CHECK (user_id = auth.uid() OR public.is_pengurus_or_admin());
CREATE POLICY "Pengurus manage program_participants" ON public.program_participants FOR ALL
  USING (public.is_pengurus_or_admin()) WITH CHECK (public.is_pengurus_or_admin());

-- SCHEDULES & ATTENDANCE
CREATE POLICY "Authenticated read schedules" ON public.activity_schedules FOR SELECT USING (auth.uid() IS NOT NULL);
CREATE POLICY "Pengurus manage schedules" ON public.activity_schedules FOR ALL
  USING (public.is_pengurus_or_admin()) WITH CHECK (public.is_pengurus_or_admin());

CREATE POLICY "Users manage own attendance or pengurus all" ON public.volunteer_attendance FOR ALL
  USING (user_id = auth.uid() OR public.is_pengurus_or_admin())
  WITH CHECK (user_id = auth.uid() OR public.is_pengurus_or_admin());

-- WORK PLANS
CREATE POLICY "Authenticated read work_plans" ON public.work_plans FOR SELECT USING (auth.uid() IS NOT NULL);
CREATE POLICY "Pengurus/Kontributor write work_plans" ON public.work_plans FOR ALL
  USING (public.get_doms_role() IN ('super_admin', 'pengurus', 'kontributor'))
  WITH CHECK (public.get_doms_role() IN ('super_admin', 'pengurus', 'kontributor'));
CREATE POLICY "Authenticated read/write work_plan_comments" ON public.work_plan_comments FOR ALL
  USING (auth.uid() IS NOT NULL) WITH CHECK (user_id = auth.uid() OR public.is_pengurus_or_admin());

-- CHAT GROUPS, CONVERSATIONS, MESSAGES, NOTIFICATIONS, ANNOUNCEMENTS
CREATE POLICY "Authenticated read chat_groups" ON public.chat_groups FOR SELECT USING (auth.uid() IS NOT NULL);
CREATE POLICY "Pengurus manage chat_groups" ON public.chat_groups FOR ALL
  USING (public.is_pengurus_or_admin()) WITH CHECK (public.is_pengurus_or_admin());

CREATE POLICY "Authenticated read/join group_members" ON public.chat_group_members FOR ALL
  USING (auth.uid() IS NOT NULL) WITH CHECK (user_id = auth.uid() OR public.is_pengurus_or_admin());

CREATE POLICY "Participants access conversations" ON public.conversations FOR ALL
  USING (participant_one = auth.uid() OR participant_two = auth.uid() OR public.is_pengurus_or_admin())
  WITH CHECK (participant_one = auth.uid() OR participant_two = auth.uid() OR public.is_pengurus_or_admin());

CREATE POLICY "Authenticated access messages" ON public.messages FOR SELECT USING (auth.uid() IS NOT NULL);
CREATE POLICY "Authenticated send messages" ON public.messages FOR INSERT WITH CHECK (sender_id = auth.uid());
CREATE POLICY "Sender or pengurus update messages" ON public.messages FOR UPDATE USING (sender_id = auth.uid() OR public.is_pengurus_or_admin());

CREATE POLICY "Users read own notifications" ON public.notifications FOR ALL
  USING (user_id = auth.uid() OR user_id IS NULL OR public.is_pengurus_or_admin())
  WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Authenticated read announcements" ON public.announcements FOR SELECT USING (auth.uid() IS NOT NULL);
CREATE POLICY "Pengurus manage announcements" ON public.announcements FOR ALL
  USING (public.is_pengurus_or_admin()) WITH CHECK (public.is_pengurus_or_admin());

-- CONTRIBUTIONS, CERTIFICATES, AUDIT LOGS
CREATE POLICY "Read own or pengurus contributions" ON public.contribution_histories FOR SELECT
  USING (user_id = auth.uid() OR public.is_pengurus_or_admin());
CREATE POLICY "Pengurus write contributions" ON public.contribution_histories FOR ALL
  USING (public.is_pengurus_or_admin()) WITH CHECK (public.is_pengurus_or_admin());

CREATE POLICY "Read own or pengurus certificates" ON public.certificates FOR SELECT
  USING (user_id = auth.uid() OR public.is_pengurus_or_admin());
CREATE POLICY "Pengurus write certificates" ON public.certificates FOR ALL
  USING (public.is_pengurus_or_admin()) WITH CHECK (public.is_pengurus_or_admin());

CREATE POLICY "Pengurus read/write activity_logs" ON public.activity_logs FOR ALL
  USING (public.is_pengurus_or_admin() OR actor_user_id = auth.uid())
  WITH CHECK (auth.uid() IS NOT NULL);

-- 11. REALTIME & PRIVATE STORAGE BUCKET
DO $$
BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE public.messages;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$
BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE public.notifications;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

INSERT INTO storage.buckets (id, name, public)
VALUES ('volunteer-docs', 'volunteer-docs', false)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Authenticated upload volunteer-docs" ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'volunteer-docs' AND auth.uid() IS NOT NULL);
CREATE POLICY "Pengurus or owner read volunteer-docs" ON storage.objects FOR SELECT
  USING (bucket_id = 'volunteer-docs' AND (public.is_pengurus_or_admin() OR owner = auth.uid()));

-- Izinkan user terautentikasi upload foto formal / lampiran chat ke bucket media
DROP POLICY IF EXISTS "Authenticated upload media" ON storage.objects;
CREATE POLICY "Authenticated upload media" ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'media' AND auth.uid() IS NOT NULL);

NOTIFY pgrst, 'reload schema';
