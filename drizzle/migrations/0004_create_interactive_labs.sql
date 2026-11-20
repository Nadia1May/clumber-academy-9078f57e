CREATE TABLE public.interactive_labs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  slug text NOT NULL UNIQUE,
  summary text NOT NULL DEFAULT '',
  stages text[] NOT NULL DEFAULT '{}'::text[],
  subjects text[] NOT NULL DEFAULT '{}'::text[],
  simulation_html text NOT NULL,
  published boolean NOT NULL DEFAULT false,
  lab_order integer NOT NULL DEFAULT 0,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

GRANT SELECT ON public.interactive_labs TO anon;
GRANT SELECT ON public.interactive_labs TO authenticated;
GRANT ALL ON public.interactive_labs TO service_role;

ALTER TABLE public.interactive_labs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Published interactive labs are viewable by everyone"
ON public.interactive_labs
FOR SELECT
TO anon, authenticated
USING (published = true);

CREATE TRIGGER set_interactive_labs_updated_at
BEFORE UPDATE ON public.interactive_labs
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();