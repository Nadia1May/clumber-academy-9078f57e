import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, CalendarDays, Clock3 } from "lucide-react";
import { useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { ReadingProgress } from "@/components/reading-progress";
import { coverFor } from "@/lib/blog-fallbacks";
import { getPublishedPost, listPublishedPosts } from "@/lib/blog.functions";
import { blogContentHtml, blogReadingMinutes } from "@/lib/blog-html";
import { formatBlogDate, resolveCta } from "@/lib/blog-format";

export const Route = createFileRoute("/blog/$slug")({
  loader: async ({ params }) => {
    const [post, all] = await Promise.all([getPublishedPost({ data: { slug: params.slug } }), listPublishedPosts()]);
    if (!post) throw notFound();
    const i = all.findIndex((p) => p.slug === post.slug);
    const pick = (p?: { slug: string; title: string }) => (p ? { slug: p.slug, title: p.title } : null);
    // List is newest first: "previous" is the older article, "next" the newer one.
    return { post, prev: pick(all[i + 1]), next: i > 0 ? pick(all[i - 1]) : null };
  },
  head: ({ loaderData, params }) => {
    if (!loaderData) return { meta: [{ title: "Article not found | Clumber Academy" }, { name: "robots", content: "noindex" }] };
    return { meta: [
      { title: `${loaderData.post.title} | Clumber Academy` },
      { name: "description", content: loaderData.post.excerpt },
      { property: "og:title", content: loaderData.post.title },
      { property: "og:description", content: loaderData.post.excerpt },
      { property: "og:type", content: "article" }, { name: "twitter:card", content: "summary_large_image" },
    ], links: [{ rel: "canonical", href: `/blog/${params.slug}` }] };
  },
  notFoundComponent: ArticleMissing,
  errorComponent: ArticleMissing,
  component: ArticlePage,
});

function ArticleMissing() {
  return (
    <section className="mx-auto max-w-3xl px-5 py-24 text-center sm:px-6">
      <h1 className="font-display font-extrabold">This article is not available</h1>
      <p className="mt-3 text-muted-foreground">It may have been unpublished. The rest of the blog is still here for you.</p>
      <Button asChild size="lg" className="mt-8">
        <Link to="/blog">Back to the blog</Link>
      </Button>
    </section>
  );
}

function ArticlePage() {
  const { post, prev, next } = Route.useLoaderData();
  const cover = coverFor(post.slug, post.cover_image, post.cover_alt);
  const readingMinutes = blogReadingMinutes(post.content);
  const cta = resolveCta(post);
  const ctaExternal = /^https?:/i.test(cta.link);
  useEffect(() => {
    const key = `viewed:${post.slug}`;
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, "1");
    void supabase.rpc("increment_blog_view", { _slug: post.slug });
  }, [post.slug]);
  return (
    <article>
      <ReadingProgress />
      <header className="mx-auto max-w-4xl px-5 pb-10 pt-14 sm:px-6">
        <Link to="/blog" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-secondary">
          <ArrowLeft className="size-4" /> All articles
        </Link>
        <p className="mt-8 text-xs text-secondary">{post.category}</p>
        <h1 className="mt-3 font-extrabold">{post.title}</h1>
        <p className="mt-4 flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
          <span>By {post.author}</span>
          {post.published_at && (
            <span className="inline-flex items-center gap-1">
              <CalendarDays className="size-4" /> {formatBlogDate(post.published_at)}
            </span>
          )}
          <span className="inline-flex items-center gap-1">
            <Clock3 className="size-4" /> {readingMinutes} min read
          </span>
        </p>
      </header>
      {cover && (
        <img src={cover.src} alt={cover.alt} width={1200} height={688} className="mx-auto aspect-[16/8] max-h-[560px] w-full max-w-6xl object-cover" />
      )}
      {post.excerpt && (
        <section aria-labelledby="nutshell" className="mx-auto mt-12 max-w-3xl px-5 sm:px-6">
          <div className="rounded-lg border-l-4 border-primary bg-chapter p-6 text-chapter-foreground">
            <h2 id="nutshell" className="text-xl font-bold">In a nutshell</h2>
            <p className="mt-2 leading-relaxed">{post.excerpt}</p>
          </div>
        </section>
      )}
      <div className="blog-content mx-auto max-w-3xl px-5 py-12 sm:px-6" dangerouslySetInnerHTML={{ __html: blogContentHtml(post.content) }} />
      {(prev || next) && (
        <nav aria-label="More articles" className="mx-auto grid max-w-3xl gap-4 px-5 pb-12 sm:grid-cols-2 sm:px-6">
          {prev ? (
            <Link to="/blog/$slug" params={{ slug: prev.slug }} className="card-surface flex min-h-11 flex-col rounded-lg p-5">
              <span className="inline-flex items-center gap-1 text-sm text-secondary"><ArrowLeft className="size-4" /> Previous article</span>
              <span className="mt-2 font-semibold">{prev.title}</span>
            </Link>
          ) : <span />}
          {next && (
            <Link to="/blog/$slug" params={{ slug: next.slug }} className="card-surface flex min-h-11 flex-col rounded-lg p-5 sm:text-right">
              <span className="inline-flex items-center gap-1 text-sm text-secondary sm:justify-end">Next article <ArrowRight className="size-4" /></span>
              <span className="mt-2 font-semibold">{next.title}</span>
            </Link>
          )}
        </nav>
      )}
      {post.cta_enabled !== false && (
        <aside className="mx-auto max-w-3xl px-5 pb-16 sm:px-6">
          <div className="card-surface rounded-lg p-7 sm:p-8">
            <h2 className="font-display font-bold">{cta.heading}</h2>
            <p className="mt-3 whitespace-pre-line leading-relaxed text-muted-foreground">{cta.body}</p>
            <Button asChild size="lg" className="mt-5">
              {ctaExternal ? (
                <a href={cta.link} target="_blank" rel="noopener noreferrer">{cta.label}</a>
              ) : (
                <a href={cta.link}>{cta.label}</a>
              )}
            </Button>
          </div>
        </aside>
      )}
    </article>
  );
}
