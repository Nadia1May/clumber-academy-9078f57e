import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, CheckCircle2, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ResetButton, WorksheetBlocks } from "@/components/worksheet-blocks";
import { readWorksheetProgress, writeWorksheetState } from "@/lib/worksheet-progress";
import { getPublishedWorksheet, listPublishedWorksheets } from "@/lib/worksheets.functions";

export const Route = createFileRoute("/worksheets/$id")({
  loader: async ({ params }) => {
    const worksheet = await getPublishedWorksheet({ data: { id: params.id } });
    if (!worksheet) throw notFound();
    const worksheets = await listPublishedWorksheets();
    return { worksheet, worksheets };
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
  const { worksheet, worksheets } = Route.useLoaderData();
  const [focusMode, setFocusMode] = useState(false);
  const [resetKey, setResetKey] = useState(0);
  const [completed, setCompleted] = useState(false);
  const sequence = useMemo(() => worksheets
    .filter((item) => {
      const sameChapter = (item.chapter_title || "General") === (worksheet.chapter_title || "General");
      const worksheetSubjects = worksheet.subjects.length ? worksheet.subjects : [worksheet.subject];
      const itemSubjects = item.subjects.length ? item.subjects : [item.subject];
      return sameChapter && itemSubjects.some((subject) => worksheetSubjects.includes(subject));
    })
    .sort((a, b) => a.lesson_order - b.lesson_order || a.title.localeCompare(b.title)), [worksheet, worksheets]);
  const currentIndex = sequence.findIndex((item) => item.id === worksheet.id);
  const previous = currentIndex > 0 ? sequence[currentIndex - 1] : undefined;
  const next = currentIndex >= 0 && currentIndex < sequence.length - 1 ? sequence[currentIndex + 1] : undefined;

  useEffect(() => {
    const state = readWorksheetProgress()[worksheet.id];
    setCompleted(state === "completed");
    if (!state) writeWorksheetState(worksheet.id, "viewed");
  }, [worksheet.id]);
  return (
    <div>
      <section className="bg-secondary py-14 text-secondary-foreground">
        <div className="mx-auto max-w-4xl px-5 sm:px-6">
          <Link to="/student-hub" className="inline-flex items-center gap-2 text-sm hover:underline">
            <ArrowLeft className="size-4" /> Student Hub
          </Link>
          <p className="mt-6 text-xs">{worksheet.chapter_title || worksheet.subject}{worksheet.lesson_number ? ` · Lesson ${worksheet.lesson_number}` : ""}</p>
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
          <WorksheetBlocks key={resetKey} blocks={worksheet.blocks} focusMode={focusMode} worksheet={{ id: worksheet.id, title: worksheet.title }} />
        </div>
        <nav aria-label="Lesson navigation" className="mt-8 border-y border-primary/15 py-5">
          {currentIndex >= 0 && sequence.length > 1 && (
            <p className="mb-3 text-sm text-muted-foreground">
              Step {currentIndex + 1} of {sequence.length} in {worksheet.chapter_title || "General"}
            </p>
          )}
          <label className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg bg-card px-4 py-3 text-sm font-semibold">
            <input type="checkbox" checked={completed} onChange={(event) => { setCompleted(event.target.checked); writeWorksheetState(worksheet.id, event.target.checked ? "completed" : "viewed"); }} className="size-5 accent-primary" />
            <CheckCircle2 className="size-5 text-primary" /> Mark as completed
          </label>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div>{previous && <Button asChild variant="ghost" className="h-auto min-h-12 w-full justify-start whitespace-normal text-left"><Link to="/worksheets/$id" params={{ id: previous.id }}><ArrowLeft /> <span><span className="block text-xs text-muted-foreground">Previous lesson</span>{previous.title}</span></Link></Button>}</div>
            <div>{next && <Button asChild variant="brand" className="h-auto min-h-12 w-full justify-end whitespace-normal text-right"><Link to="/worksheets/$id" params={{ id: next.id }}><span><span className="block text-xs opacity-80">Next lesson</span>{next.title}</span> <ArrowRight /></Link></Button>}</div>
          </div>
        </nav>
      </section>
    </div>
  );
}
