ALTER TABLE public.worksheets ADD COLUMN IF NOT EXISTS year_group text NOT NULL DEFAULT '';
ALTER TABLE public.curriculum_topics ADD COLUMN IF NOT EXISTS year_group text NOT NULL DEFAULT '';
ALTER TABLE public.curriculum_topics DROP CONSTRAINT IF EXISTS curriculum_topics_subject_title_key;
ALTER TABLE public.curriculum_topics ADD CONSTRAINT curriculum_topics_subject_year_title_key UNIQUE (subject, year_group, title);