-- ============================================================================
-- MIGRATION: DETAIL JADWAL, KONFIRMASI KOMITMEN RENCANA KERJA, & SERTIFIKAT
-- ============================================================================

-- 1. Tambah kolom detail pada activity_schedules
ALTER TABLE public.activity_schedules
  ADD COLUMN IF NOT EXISTS meeting_point TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS equipment_notes TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS volunteer_quota INT DEFAULT 0;

-- 2. Tabel Konfirmasi & Komitmen Relawan pada Rencana Kerja
CREATE TABLE IF NOT EXISTS public.work_plan_confirmations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  work_plan_id UUID NOT NULL REFERENCES public.work_plans(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.user_accounts(id) ON DELETE CASCADE,
  can_participate BOOLEAN NOT NULL DEFAULT true,
  commitment_statement BOOLEAN NOT NULL DEFAULT false,
  notes TEXT DEFAULT '',
  confirmed_by_pengurus BOOLEAN NOT NULL DEFAULT false,
  confirmed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(work_plan_id, user_id)
);

ALTER TABLE public.work_plan_confirmations ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users manage own work_plan_confirmations or pengurus all" ON public.work_plan_confirmations;
CREATE POLICY "Users manage own work_plan_confirmations or pengurus all"
  ON public.work_plan_confirmations FOR ALL
  USING (user_id = auth.uid() OR public.is_pengurus_or_admin())
  WITH CHECK (user_id = auth.uid() OR public.is_pengurus_or_admin());

NOTIFY pgrst, 'reload schema';
