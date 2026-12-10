import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Clock3 } from "lucide-react";
import { blogReadingMinutes } from "@/lib/blog-html";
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
  return <div><section className="px-3 pt-4 sm:px-6"><div className="mx-auto max-w-7xl rounded-3xl bg-primary px-6 py-12 text-primary-foreground shadow-lg sm:px-10"><p className="text-sm text-secondary-tint">Learning resources</p><h1 className="mt-4 font-extrabold">Clear ideas <span className="text-secondary-tint">for calmer learning.</span></h1><p className="mt-5 max-w-2xl text-lg leading-relaxed text-primary-foreground/85">Short, practical articles for students and the people supporting them.</p></div></section><div><section className="mx-auto grid max-w-7xl gap-6 px-5 py-16 sm:px-6 md:grid-cols-2">{posts.map((post) => { const cover = coverFor(post.slug, post.cover_image, post.cover_alt); const mins = blogReadingMinutes(post.content); return <article key={post.slug} className="overflow-hidden rounded-3xl card-surface text-card-foreground">{cover && <img src={cover.src} alt={cover.alt} width={1200} height={688} className="aspect-video w-full object-cover"/>}<div className="p-7"><p className="flex flex-wrap items-center gap-3 text-sm text-secondary"><span>{post.category}</span><span className="inline-flex items-center gap-1 text-card-foreground/80"><Clock3 className="size-4"/> {mins} min read</span></p><h3 className="mt-3 font-bold">{post.title}</h3><p className="mt-4 line-clamp-2 leading-relaxed text-card-foreground/85">{post.excerpt}</p><Link to="/blog/$slug" params={{ slug: post.slug }} className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-full bg-secondary px-5 font-semibold text-secondary-foreground hover:bg-secondary/90">Read article <ArrowRight className="size-4"/></Link></div></article>; })}</section></div></div>;
}
