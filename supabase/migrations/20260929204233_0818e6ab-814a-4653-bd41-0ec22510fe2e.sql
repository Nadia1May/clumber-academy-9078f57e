CREATE TABLE public.curriculum_topics (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  subject text NOT NULL,
  title text NOT NULL,
  topic_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (subject, title)
);

GRANT SELECT ON public.curriculum_topics TO anon;
GRANT SELECT ON public.curriculum_topics TO authenticated;
GRANT ALL ON public.curriculum_topics TO service_role;

ALTER TABLE public.curriculum_topics ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Curriculum topics are viewable by everyone"
ON public.curriculum_topics FOR SELECT
TO anon, authenticated
USING (true);

CREATE TRIGGER update_curriculum_topics_updated_at
BEFORE UPDATE ON public.curriculum_topics
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();