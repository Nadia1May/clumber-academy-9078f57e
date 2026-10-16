ALTER TABLE public.blog_posts
  ADD COLUMN cta_enabled boolean NOT NULL DEFAULT true,
  ADD COLUMN cta_heading text NOT NULL DEFAULT '',
  ADD COLUMN cta_body text NOT NULL DEFAULT '',
  ADD COLUMN cta_label text NOT NULL DEFAULT '',
  ADD COLUMN cta_link text NOT NULL DEFAULT '';