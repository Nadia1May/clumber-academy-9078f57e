import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { coverFor } from "@/lib/blog-fallbacks";
import { listPublishedPosts } from "@/lib/blog.functions";

export const Route = createFileRoute("/blog/")({
  head: () => ({ meta: [
    { title: "Science Learning Blog | Clumber Academy" },
    { name: "description", content: "Practical ideas for calmer revision, neurodivergent-friendly study and understanding school science." },
    { property: "og:title", content: "Science Learning Blog | Clumber Academy" },
    { property: "og:description", content: "Supportive articles for science learners and their families." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ], links: [{ rel: "canonical", href: "/blog" }] }),
  loader: async () => ({ posts: await listPublishedPosts() }),
  errorComponent: BlogPage,
  component: BlogPage,
});

function BlogPage() {
  const posts = Route.useLoaderData({ select: (data) => data?.posts ?? [] });
  return <div><section className="border-b border-primary/10 bg-chapter py-20"><div className="mx-auto max-w-7xl px-5 sm:px-6"><p className="text-xs text-secondary">Learning resources</p><h1 className="mt-4 text-4xl font-extrabold text-primary sm:text-6xl">Clear ideas for calmer learning</h1><p className="mt-5 max-w-2xl text-lg text-muted-foreground">Short, practical articles for students and the people supporting them.</p></div></section><section className="mx-auto grid max-w-7xl gap-6 px-5 py-16 sm:px-6 md:grid-cols-2">{posts.map((post) => { const cover = coverFor(post.slug, post.cover_image, post.cover_alt); return <article key={post.slug} className="overflow-hidden rounded-lg bg-card shadow-sm">{cover && <img src={cover.src} alt={cover.alt} width={1200} height={688} className="aspect-video w-full object-cover"/>}<div className="p-7"><p className="text-xs text-secondary">{post.category}</p><h2 className="mt-3 text-3xl font-bold">{post.title}</h2><p className="mt-4 leading-relaxed text-muted-foreground">{post.excerpt}</p><Link to="/blog/$slug" params={{ slug: post.slug }} className="mt-6 inline-flex min-h-11 items-center gap-2 font-semibold text-secondary">Read article <ArrowRight className="size-4"/></Link></div></article>; })}</section></div>;
}
