CREATE TABLE public.worksheets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  subject text NOT NULL DEFAULT 'GCSE Biology',
  description text NOT NULL DEFAULT '',
  blocks jsonb NOT NULL DEFAULT '[]'::jsonb,
  published boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.worksheets TO anon;
GRANT SELECT ON public.worksheets TO authenticated;
GRANT ALL ON public.worksheets TO service_role;

ALTER TABLE public.worksheets ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Published worksheets are viewable by everyone"
ON public.worksheets FOR SELECT
TO anon, authenticated
USING (published = true);

CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$ BEGIN NEW.updated_at = now(); RETURN NEW; END; $$ LANGUAGE plpgsql SET search_path = public;

CREATE TRIGGER update_worksheets_updated_at
BEFORE UPDATE ON public.worksheets
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();