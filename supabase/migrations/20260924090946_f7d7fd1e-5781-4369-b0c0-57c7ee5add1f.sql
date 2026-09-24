CREATE TABLE public.blog_posts (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  excerpt text not null default '',
  content jsonb not null default '[]'::jsonb,
  category text not null default 'Study Support',
  cover_image text not null default '',
  cover_alt text not null default '',
  author text not null default 'Nadia',
  published boolean not null default false,
  published_at date,
  created_at timestamp with time zone not null default now(),
  updated_at timestamp with time zone not null default now()
);
GRANT SELECT ON public.blog_posts TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.blog_posts TO authenticated;
GRANT ALL ON public.blog_posts TO service_role;
ALTER TABLE public.blog_posts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Published posts are viewable by everyone" ON public.blog_posts FOR SELECT TO anon, authenticated USING (published = true);
CREATE TRIGGER update_blog_posts_updated_at BEFORE UPDATE ON public.blog_posts FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
INSERT INTO public.blog_posts (title, slug, excerpt, content, category, cover_alt, author, published, published_at) VALUES
('Revision without overwhelm', 'revision-without-overwhelm', 'A calm, flexible way to make revision feel smaller, clearer and more achievable.', '["Revision does not need to mean long hours, rigid timetables or trying to cover everything at once. For many neurodivergent learners, a smaller and more flexible starting point is much easier to return to.", "Choose one clearly defined task, such as explaining a single diagram or answering three questions. Keep the materials you need visible, remove anything unrelated, and decide what ''enough for today'' looks like before you begin.", "A good revision plan should support the learner rather than become another test. Rest, movement and changing approach are useful parts of learning, not signs that something has gone wrong."]'::jsonb, 'Study skills', 'Organised biology revision cards, notebook and leaf specimen', 'Nadia', true, '2026-09-01'),
('Making cell biology click', 'making-cell-biology-click', 'Use comparison, drawing and simple prompts to build a connected understanding of cells.', '["Cell biology contains many new words, but the ideas become easier when they are connected. Start by comparing structures rather than learning each definition in isolation.", "Draw a simple plant cell and animal cell side by side. Add one label at a time, then say what that structure does in your own words. Accuracy can come after the first rough explanation.", "When a topic feels stuck, change the format: speak it, sketch it, sort cards or explain it to someone else. Different routes into the same idea can make recall more reliable."]'::jsonb, 'GCSE Biology', 'Editorial illustration of a microscope, cells, chromosomes and notebook', 'Nadia', true, '2026-09-08');