import { useEffect, useMemo, useState } from "react";
import { Link, createFileRoute, notFound } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { ArrowLeft, ArrowRight, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ResetButton, WorksheetBlocks } from "@/components/worksheet-blocks";
import { LearningObjectives } from "@/components/learning-objectives";
import { TaskTimerBar } from "@/components/task-timer-bar";
import { getPublishedWorksheet, listPublishedWorksheets } from "@/lib/worksheets.functions";
import { readWorksheetProgress, writeWorksheetState } from "@/lib/worksheet-progress";
import { compareLessons } from "@/lib/worksheet-taxonomy";
import { objectivesSummary } from "@/lib/worksheet-objectives";
import { timedTasks } from "@/lib/worksheet-types";

const worksheetQuery = (id: string) =>
  queryOptions({
    queryKey: ["worksheet", id],
    queryFn: async () => {
      const worksheet = await getPublishedWorksheet({ data: { id } });
      if (!worksheet) throw notFound();
      return worksheet;
    },
  });

const publishedQuery = queryOptions({
  queryKey: ["published-worksheets"],
  queryFn: () => listPublishedWorksheets(),
});

export const Route = createFileRoute("/worksheets/$id")({
  loader: async ({ params, context }) => {
    const worksheet = await context.queryClient.ensureQueryData(worksheetQuery(params.id));
    await context.queryClient.ensureQueryData(publishedQuery);
    return worksheet;
  },
  head: ({ loaderData }) => ({
    meta: loaderData
      ? [
          { title: `${loaderData.title} | Clumber Academy` },
          { name: "description", content: objectivesSummary(loaderData.description) || `Interactive worksheet: ${loaderData.title}` },
          { property: "og:title", content: `${loaderData.title} | Clumber Academy` },
          { property: "og:description", content: objectivesSummary(loaderData.description) || `Interactive worksheet: ${loaderData.title}` },
          { property: "og:type", content: "article" },
          { name: "twitter:card", content: "summary" },
        ]
      : [{ title: "Worksheet not found | Clumber Academy" }, { name: "robots", content: "noindex" }],
  }),
  component: WorksheetPage,
  notFoundComponent: () => (
    <div className="mx-auto max-w-2xl px-6 py-24 text-center">
      <h1>Worksheet not found</h1>
      <p className="mt-3 text-muted-foreground">It may have been unpublished or the link has changed.</p>
      <Button asChild variant="brand" className="mt-6">
        <Link to="/student-hub">Back to the Student Hub</Link>
      </Button>
    </div>
  ),
});

function WorksheetPage() {
  const { data: worksheet } = useSuspenseQuery(worksheetQuery(Route.useParams().id));
  const { data: allPublished } = useSuspenseQuery(publishedQuery);
  const [focusMode, setFocusMode] = useState(false);
  const [resetKey, setResetKey] = useState(0);
  const [completed, setCompleted] = useState(false);
  const [activeTaskId, setActiveTaskId] = useState<string | null>(null);

  useEffect(() => {
    if (readWorksheetProgress()[worksheet.id] !== "completed") {
      writeWorksheetState(worksheet.id, "viewed");
    }
    setCompleted(readWorksheetProgress()[worksheet.id] === "completed");
  }, [worksheet.id]);

  const tasks = useMemo(() => timedTasks(worksheet.blocks), [worksheet.blocks]);

  const sequence = useMemo(() => {
    const subject = worksheet.subjects[0] ?? worksheet.subject;
    return allPublished
      .filter(
        (item) =>
          item.id !== undefined &&
          (item.subjects[0] ?? item.subject) === subject &&
          item.chapter_title === worksheet.chapter_title &&
          item.year_group === worksheet.year_group,
      )
      .sort(compareLessons);
  }, [allPublished, worksheet]);

  const index = sequence.findIndex((item) => item.id === worksheet.id);
  const prev = index > 0 ? sequence[index - 1] : undefined;
  const next = index >= 0 && index < sequence.length - 1 ? sequence[index + 1] : undefined;

  const markCompleted = (checked: boolean) => {
    writeWorksheetState(worksheet.id, checked ? "completed" : "viewed");
    setCompleted(checked);
  };

  return (
    <div className="pb-20">
      <section className="bg-primary text-primary-foreground">
        <div className="mx-auto max-w-4xl px-6 py-12">
          <Link to="/student-hub" className="inline-flex items-center gap-2 text-sm text-primary-foreground/80 hover:text-primary-foreground">
            <ArrowLeft className="size-4" /> Back to the Student Hub
          </Link>
          <h1 className="mt-4 font-display font-extrabold">{worksheet.title}</h1>
          <LearningObjectives text={worksheet.description} />
          <p className="mt-4 text-sm text-primary-foreground/75">
            About {worksheet.estimated_minutes} minutes · take it entirely at your own pace
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-4xl px-6">
        {tasks.length > 0 && (
          <div className="sticky top-20 z-40 -mx-2 px-2 pt-4">
            <TaskTimerBar tasks={tasks} activeId={activeTaskId} onStartTask={setActiveTaskId} />
          </div>
        )}

        <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-muted-foreground">
            {sequence.length > 0 && index >= 0
              ? `Step ${index + 1} of ${sequence.length} in ${worksheet.chapter_title || "this chapter"}`
              : "A standalone worksheet"}
          </p>
          <div className="flex flex-wrap gap-2">
            <Button variant="ghost" onClick={() => setFocusMode(!focusMode)}>
              {focusMode ? <EyeOff /> : <Eye />} {focusMode ? "Show everything" : "Focus mode"}
            </Button>
            <ResetButton onReset={() => { setResetKey((k) => k + 1); setActiveTaskId(null); }} />
          </div>
        </div>

        <div className="mt-6" key={resetKey}>
          <WorksheetBlocks
            blocks={worksheet.blocks}
            focusMode={focusMode}
            worksheet={{ id: worksheet.id, title: worksheet.title }}
            activeTaskId={activeTaskId}
            onTaskClick={setActiveTaskId}
          />
        </div>

        <label className="mt-10 flex cursor-pointer items-center gap-3 rounded-lg border border-primary/15 bg-card p-5">
          <input
            type="checkbox"
            checked={completed}
            onChange={(e) => markCompleted(e.target.checked)}
            className="size-5 accent-[#123524]"
          />
          <span>
            <span className="font-semibold">Mark as completed</span>
            <span className="block text-sm text-muted-foreground">Only tick this when it genuinely feels done. It is saved on this device.</span>
          </span>
        </label>

        <nav className="mt-8 flex flex-wrap items-center justify-between gap-3" aria-label="Lesson navigation">
          {prev ? (
            <Button asChild variant="ghost">
              <Link to="/worksheets/$id" params={{ id: prev.id }}>
                <ArrowLeft /> Previous lesson
              </Link>
            </Button>
          ) : (
            <span />
          )}
          {next && (
            <Button asChild variant="brand">
              <Link to="/worksheets/$id" params={{ id: next.id }}>
                Next lesson <ArrowRight />
              </Link>
            </Button>
          )}
        </nav>
      </div>
    </div>
  );
}
