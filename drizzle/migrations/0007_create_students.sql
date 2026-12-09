CREATE TABLE public.students (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  parent_name text NOT NULL DEFAULT '',
  email text NOT NULL DEFAULT '',
  code text NOT NULL UNIQUE,
  modules text[] NOT NULL DEFAULT '{}',
  notes text NOT NULL DEFAULT '',
  active boolean NOT NULL DEFAULT true,
  last_seen_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.students TO service_role;
ALTER TABLE public.students ENABLE ROW LEVEL SECURITY;
CREATE TRIGGER students_updated_at BEFORE UPDATE ON public.students
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TABLE public.student_lesson_progress (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  worksheet_id uuid NOT NULL,
  state text NOT NULL DEFAULT 'viewed',
  completed_at timestamptz,
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (student_id, worksheet_id)
);
GRANT ALL ON public.student_lesson_progress TO service_role;
ALTER TABLE public.student_lesson_progress ENABLE ROW LEVEL SECURITY;