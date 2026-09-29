ALTER TABLE public.curriculum_topics
  ADD COLUMN IF NOT EXISTS exam_board text NOT NULL DEFAULT 'General / All Boards';

UPDATE public.curriculum_topics
  SET exam_board = 'Edexcel'
  WHERE subject = 'GCSE Biology' AND exam_board = 'General / All Boards';

ALTER TABLE public.curriculum_topics
  DROP CONSTRAINT curriculum_topics_subject_year_title_key;

ALTER TABLE public.curriculum_topics
  ADD CONSTRAINT curriculum_topics_subject_year_board_title_key UNIQUE (subject, year_group, exam_board, title);