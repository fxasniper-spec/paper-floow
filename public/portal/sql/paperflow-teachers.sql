-- ============================================================================
-- PaperFlow Multi-Tenant SaaS — Teachers Table Schema (Step 1 Preparation)
-- ============================================================================
-- Run this SQL in Supabase SQL Editor when moving teacher registry and
-- tenant isolation to Supabase in Step 2. Currently, Step 1 manages teachers
-- via PaperFlow's local Main Admin API (.data/teachers.json).

CREATE TABLE IF NOT EXISTS public.teachers (
  id TEXT PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  subject TEXT NOT NULL DEFAULT '',
  institute_name TEXT NOT NULL DEFAULT '',
  logo_url TEXT NOT NULL DEFAULT '',
  photo_url TEXT NOT NULL DEFAULT '/assets/teacher-placeholder.svg',
  primary_color TEXT NOT NULL DEFAULT '#1F3D2B',
  accent_color TEXT NOT NULL DEFAULT '#C9953A',
  hero_headline TEXT NOT NULL DEFAULT '',
  hero_subtitle TEXT NOT NULL DEFAULT '',
  phone TEXT NOT NULL DEFAULT '',
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_teachers_slug ON public.teachers (LOWER(slug));
CREATE INDEX IF NOT EXISTS idx_teachers_active ON public.teachers (is_active);

-- Step 2 preparation: future tenant foreign keys on core tables
-- ALTER TABLE public.students ADD COLUMN IF NOT EXISTS teacher_id TEXT REFERENCES public.teachers(id);
-- ALTER TABLE public.papers ADD COLUMN IF NOT EXISTS teacher_id TEXT REFERENCES public.teachers(id);
-- ALTER TABLE public.pdf_exams ADD COLUMN IF NOT EXISTS teacher_id TEXT REFERENCES public.teachers(id);
-- ALTER TABLE public.exam_years ADD COLUMN IF NOT EXISTS teacher_id TEXT REFERENCES public.teachers(id);
-- ALTER TABLE public.ranking_groups ADD COLUMN IF NOT EXISTS teacher_id TEXT REFERENCES public.teachers(id);
