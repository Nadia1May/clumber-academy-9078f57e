CREATE TABLE public.revision_cards (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  subjects text[] NOT NULL DEFAULT '{}',
  topics text[] NOT NULL DEFAULT '{}',
  exam_boards text[] NOT NULL DEFAULT '{}',
  year_group text NOT NULL DEFAULT '',
  higher_only boolean NOT NULL DEFAULT false,
  triple_only boolean NOT NULL DEFAULT false,
  front text NOT NULL DEFAULT '',
  back text NOT NULL DEFAULT '',
  hint text NOT NULL DEFAULT '',
  image text NOT NULL DEFAULT '',
  published boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.revision_cards TO anon, authenticated;
GRANT ALL ON public.revision_cards TO service_role;
ALTER TABLE public.revision_cards ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Published revision cards are viewable by everyone" ON public.revision_cards FOR SELECT TO anon, authenticated USING (published = true);
CREATE TRIGGER revision_cards_updated_at BEFORE UPDATE ON public.revision_cards FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();