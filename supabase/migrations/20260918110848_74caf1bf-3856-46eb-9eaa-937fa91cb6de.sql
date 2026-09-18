ALTER TABLE public.worksheets
  ADD COLUMN IF NOT EXISTS slug text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS subjects text[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS exam_boards text[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS science_types text[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS tiers text[] NOT NULL DEFAULT '{}';

UPDATE public.worksheets
SET subjects = ARRAY[subject]
WHERE cardinality(subjects) = 0 AND coalesce(subject, '') <> '';

CREATE INDEX IF NOT EXISTS worksheets_slug_idx ON public.worksheets (slug);