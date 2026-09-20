ALTER TABLE public.worksheets
  ADD COLUMN chapter_title text NOT NULL DEFAULT 'General',
  ADD COLUMN lesson_number text NOT NULL DEFAULT '',
  ADD COLUMN lesson_order integer NOT NULL DEFAULT 0,
  ADD COLUMN estimated_minutes integer NOT NULL DEFAULT 5;

ALTER TABLE public.worksheets
  ADD CONSTRAINT worksheets_estimated_minutes_check CHECK (estimated_minutes BETWEEN 1 AND 240);