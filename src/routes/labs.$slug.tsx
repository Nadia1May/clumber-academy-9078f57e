import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, FlaskConical } from "lucide-react";
import { Button } from "@/components/ui/button";
import { InteractiveLabFrame } from "@/components/interactive-lab-frame";
import { getPublishedInteractiveLab } from "@/lib/interactive-labs.functions";

export const Route = createFileRoute("/labs/$slug")({
  loader: async ({ params }) => {
    const lab = await getPublishedInteractiveLab({ data: { slug: params.slug } });
    if (!lab) throw notFound();
    return { lab };
  },
  head: ({ loaderData, params }) => {
    if (!loaderData) return { meta: [{ title: "Lab unavailable | Clumber Academy" }, { name: "robots", content: "noindex" }] };
    const description = loaderData.lab.summary || `Explore ${loaderData.lab.title}, an interactive science lab from Clumber Academy.`;
    return {
      meta: [
        { title: `${loaderData.lab.title} | Clumber Academy Interactive Labs` },
        { name: "description", content: description },
        { property: "og:title", content: loaderData.lab.title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary" },
      ],
      links: [{ rel: "canonical", href: `/labs/${params.slug}` }],
    };
  },
  notFoundComponent: LabMissing,
  errorComponent: LabMissing,
  component: LabPage,
});

function LabMissing() {
  return <section className="mx-auto max-w-3xl px-5 py-24 text-center sm:px-6">
    <FlaskConical className="mx-auto size-8 text-secondary" />
    <h1 className="mt-4 font-display font-extrabold">This lab is not available</h1>
    <p className="mt-3 text-muted-foreground">It may have been unpublished. Your other interactive labs are still ready to explore.</p>
    <Button asChild size="lg" className="mt-8"><Link to="/student-hub" search={{ tab: "labs" }}>Back to Interactive Labs</Link></Button>
  </section>;
}

function LabPage() {
  const { lab } = Route.useLoaderData();
  return <article className="mx-auto max-w-7xl px-3 py-7 sm:px-6">
    <Button asChild variant="ghost" size="sm"><Link to="/student-hub" search={{ tab: "labs" }}><ArrowLeft /> Back to Interactive Labs</Link></Button>
    <header className="mx-auto mt-5 max-w-4xl text-center">
      <FlaskConical className="mx-auto size-8 text-secondary" aria-hidden="true" />
      <h1 className="mt-4 font-extrabold">{lab.title}</h1>
      <p className="mx-auto mt-4 max-w-2xl leading-relaxed text-muted-foreground">{lab.summary}</p>
      <div className="mt-4 flex flex-wrap justify-center gap-2 text-xs">
        {[...lab.stages, ...lab.subjects].map((tag) => <span key={tag} className="rounded-full border border-primary/20 px-3 py-1">{tag}</span>)}
      </div>
      <p className="mt-4 text-sm text-muted-foreground">Explore at your own pace. Pause or revisit any part whenever you like.</p>
    </header>
    <InteractiveLabFrame title={lab.title} html={lab.simulation_html} loading="eager" className="mt-7 h-[78vh] min-h-[650px] max-h-[1000px]" />
  </article>;
}
