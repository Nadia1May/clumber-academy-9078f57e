import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, CalendarDays, Clock3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { coverFor } from "@/lib/blog-fallbacks";
import { getPublishedPost } from "@/lib/blog.functions";

export const Route = createFileRoute("/blog/$slug")({
  loader: async ({ params }) => {
    const post = await getPublishedPost({ data: { slug: params.slug } });
    if (!post) throw notFound();
    return { post };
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
      <h1 className="font-display text-3xl font-extrabold">This article is not available</h1>
      <p className="mt-3 text-muted-foreground">It may have been unpublished. The rest of the blog is still here for you.</p>
      <Button asChild size="lg" className="mt-8">
        <Link to="/blog">Back to the blog</Link>
      </Button>
    </section>
  );
}

function ArticlePage() {
  const { post } = Route.useLoaderData();
  const cover = coverFor(post.slug, post.cover_image, post.cover_alt);
  const words = post.content.join(" ").split(/\s+/).filter(Boolean).length;
  const readingMinutes = Math.max(1, Math.round(words / 200));
  return (
    <article>
      <header className="mx-auto max-w-4xl px-5 pb-10 pt-14 sm:px-6">
        <Link to="/blog" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-secondary">
          <ArrowLeft className="size-4" /> All articles
        </Link>
        <p className="mt-8 text-xs text-secondary">{post.category}</p>
        <h1 className="mt-3 text-4xl font-extrabold sm:text-6xl">{post.title}</h1>
        <p className="mt-5 max-w-2xl text-lg text-muted-foreground">{post.excerpt}</p>
        <p className="mt-4 flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
          <span>By {post.author}</span>
          {post.published_at && (
            <span className="inline-flex items-center gap-1">
              <CalendarDays className="size-4" /> {post.published_at}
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
      <div className="mx-auto max-w-3xl space-y-6 px-5 py-12 text-lg leading-8 sm:px-6">
        {post.content.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>
      <aside className="mx-auto max-w-3xl px-5 pb-16 sm:px-6">
        <div className="rounded-lg border border-primary/10 bg-card p-7 sm:p-8">
          <h2 className="font-display text-2xl font-bold">Would some one to one support help?</h2>
          <p className="mt-3 leading-relaxed text-muted-foreground">
            If this topic feels heavy right now, a calm chat can help. Book a free consultation and we can talk
            through what would make learning feel easier.
          </p>
          <Button asChild size="lg" className="mt-5">
            <Link to="/contact">Book a free consultation</Link>
          </Button>
        </div>
      </aside>
    </article>
  );
}
