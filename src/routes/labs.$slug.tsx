import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useRef, useState, useEffect } from "react";
import { ArrowLeft, FlaskConical, Maximize2, Minimize2 } from "lucide-react";
import { nativeLabs } from "@/components/labs/native-labs";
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
  const ref = useRef<HTMLElement>(null);
  const [full, setFull] = useState(false);
  useEffect(() => {
    const on = () => setFull(document.fullscreenElement === ref.current);
    document.addEventListener("fullscreenchange", on);
    return () => document.removeEventListener("fullscreenchange", on);
  }, []);
  const toggle = () => (document.fullscreenElement ? document.exitFullscreen() : ref.current?.requestFullscreen());
  const Native = nativeLabs[lab.slug];
  return <article ref={ref} className="flex min-h-[calc(100vh-5rem)] flex-col gap-4 overflow-auto bg-background px-3 py-4 sm:px-6">
    <div className="flex flex-wrap items-center justify-between gap-3">
      {!full && <Button asChild variant="outline" size="sm"><Link to="/student-hub" search={{ tab: "labs" }}><ArrowLeft /> Back to Interactive Labs</Link></Button>}
      <h1 className="text-xl font-bold sm:text-2xl">{lab.title}</h1>
      <Button variant="outline" size="sm" onClick={toggle}>{full ? <><Minimize2 /> Exit full screen</> : <><Maximize2 /> Full screen</>}</Button>
    </div>
    {Native ? <div className="flex-1"><Native /></div> : <InteractiveLabFrame title={lab.title} html={lab.simulation_html} loading="eager" className="min-h-[650px] flex-1" />}
  </article>;
}
