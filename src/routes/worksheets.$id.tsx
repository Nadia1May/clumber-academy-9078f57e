import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowLeft, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ResetButton, WorksheetBlocks } from "@/components/worksheet-blocks";
import { getPublishedWorksheet } from "@/lib/worksheets.functions";

export const Route = createFileRoute("/worksheets/$id")({
  loader: async ({ params }) => {
    const worksheet = await getPublishedWorksheet({ data: { id: params.id } });
    if (!worksheet) throw notFound();
    return { worksheet };
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return { meta: [{ title: "Worksheet unavailable | Clumber Academy" }, { name: "robots", content: "noindex" }] };
    }
    const { title, subject, description } = loaderData.worksheet;
    const full = `${title} | ${subject} worksheet | Clumber Academy`;
    const text = description || `A calm, step by step ${subject} worksheet from Clumber Academy.`;
    return {
      meta: [
        { title: full },
        { name: "description", content: text },
        { property: "og:title", content: full },
        { property: "og:description", content: text },
        { property: "og:type", content: "article" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  notFoundComponent: WorksheetMissing,
  errorComponent: WorksheetMissing,
  component: WorksheetPage,
});

function WorksheetMissing() {
  return (
    <section className="mx-auto max-w-3xl px-5 py-24 text-center sm:px-6">
      <h1 className="font-display text-3xl font-extrabold">This worksheet is not available</h1>
      <p className="mt-3 text-muted-foreground">It may have been unpublished. You can browse the others in the Student Hub.</p>
      <Button asChild variant="default" size="lg" className="mt-8">
        <Link to="/student-hub">Back to the Student Hub</Link>
      </Button>
    </section>
  );
}

function WorksheetPage() {
  const { worksheet } = Route.useLoaderData();
  const [focusMode, setFocusMode] = useState(false);
  const [resetKey, setResetKey] = useState(0);
  return (
    <div>
      <section className="bg-secondary py-14 text-secondary-foreground">
        <div className="mx-auto max-w-4xl px-5 sm:px-6">
          <Link to="/student-hub" className="inline-flex items-center gap-2 text-sm hover:underline">
            <ArrowLeft className="size-4" /> Student Hub
          </Link>
          <p className="mt-6 text-xs">{worksheet.subject}</p>
          <h1 className="mt-3 font-display text-4xl font-extrabold sm:text-5xl">{worksheet.title}</h1>
          {worksheet.description && (
            <p className="mt-4 max-w-2xl text-lg leading-relaxed text-secondary-foreground/85">{worksheet.description}</p>
          )}
        </div>
      </section>
      <section className="mx-auto max-w-4xl px-5 py-12 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-primary/10 bg-card px-4 py-3">
          <p className="text-sm text-muted-foreground">Work through this at whatever pace suits you today.</p>
          <div className="flex flex-wrap gap-2">
            <Button variant={focusMode ? "default" : "ghost"} onClick={() => setFocusMode(!focusMode)}>
              <Eye /> {focusMode ? "Focus mode on" : "Focus mode"}
            </Button>
            <ResetButton onReset={() => { setResetKey((n) => n + 1); setFocusMode(false); }} />
          </div>
        </div>
        {focusMode && (
          <p className="mt-3 text-sm text-muted-foreground">Focus mode softens the other sections, hover or tab to a section to bring it forward.</p>
        )}
        <div className="mt-6">
          <WorksheetBlocks key={resetKey} blocks={worksheet.blocks} focusMode={focusMode} />
        </div>
      </section>
    </div>
  );
}
