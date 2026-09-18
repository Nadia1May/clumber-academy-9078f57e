import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { posts } from "@/lib/blog-data";

export const Route = createFileRoute("/blog/$slug")({
  loader: ({ params }) => { const post = posts.find((item) => item.slug === params.slug); if (!post) throw notFound(); return { post }; },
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
  component: ArticlePage,
});

function ArticlePage() { const { post } = Route.useLoaderData(); return <article><header className="mx-auto max-w-4xl px-5 pb-10 pt-14 sm:px-6"><Link to="/blog" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-secondary"><ArrowLeft className="size-4"/> All articles</Link><p className="mt-8 font-mono text-xs uppercase text-secondary">{post.category}</p><h1 className="mt-3 text-4xl font-extrabold sm:text-6xl">{post.title}</h1><p className="mt-5 max-w-2xl text-lg text-muted-foreground">{post.excerpt}</p></header><img src={post.image} alt={post.alt} width={1200} height={688} className="mx-auto aspect-[16/8] max-h-[560px] w-full max-w-6xl object-cover"/><div className="mx-auto max-w-3xl space-y-6 px-5 py-12 text-lg leading-8 sm:px-6">{post.content.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</div></article>; }