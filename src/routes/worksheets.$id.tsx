import {
  recordSessionLessonCompleted,
  removeSessionLessonCompleted,
} from "@/lib/study-session";
import { useEffect, useMemo, useState } from "react";
import { Link, createFileRoute, notFound } from "@tanstack/react-router";
import { queryOptions, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { ArrowLeft, ArrowRight, Eye, EyeOff, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ResetButton, WorksheetBlocks } from "@/components/worksheet-blocks";
import { LearningObjectives } from "@/components/learning-objectives";
import { LessonConfidencePrompt } from "@/components/spec-confidence";
import { TaskTimerBar } from "@/components/task-timer-bar";
import { getPublishedWorksheet, listPublishedWorksheets } from "@/lib/worksheets.functions";
import { readWorksheetProgress, writeWorksheetState } from "@/lib/worksheet-progress";
import { readStudentAccount, saveLessonForStudent, STUDENT_ACCOUNT_EVENT } from "@/lib/student-account";
import { EnrolRequestBox } from "@/components/enrol-request-box";
import { StudentCodeBox } from "@/components/student-code-box";
import { lessonEnrolment } from "@/lib/lesson-access";
import { enrolmentLabel } from "@/lib/student-codes";
import { rememberLesson } from "@/lib/resume-lesson";
import { compareLessons } from "@/lib/worksheet-taxonomy";
import { objectivesSummary } from "@/lib/worksheet-objectives";
import { isReadingBlock, timedTasks } from "@/lib/worksheet-types";
import { EXTRA_TIME_OPTIONS, PROFILE_EVENT, readStudentProfile, scaledMinutes, type ExtraTime } from "@/lib/student-profile";

const worksheetQuery = (id: string) =>
  queryOptions({
    queryKey: ["worksheet", id],
    queryFn: async () => {
      // The code lives on the student's device, so the server render of a paid lesson is locked until the browser asks again.
      const code = readStudentAccount()?.code;
      const worksheet = await getPublishedWorksheet({ data: { id, ...(code ? { code } : {}) } });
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
  const [extraTime, setExtraTime] = useState<ExtraTime>("none");

  useEffect(() => {
    const sync = () => setExtraTime(readStudentProfile()?.extraTime ?? "none");
    sync();
    window.addEventListener(PROFILE_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(PROFILE_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const queryClient = useQueryClient();
  const locked = worksheet.locked === true;
  useEffect(() => {
    if (!locked) return;
    const retry = () => { if (readStudentAccount()) void queryClient.invalidateQueries({ queryKey: ["worksheet", worksheet.id] }); };
    retry();
    window.addEventListener(STUDENT_ACCOUNT_EVENT, retry);
    return () => window.removeEventListener(STUDENT_ACCOUNT_EVENT, retry);
  }, [locked, worksheet.id, queryClient]);

  useEffect(() => {
    if (locked) return;
    rememberLesson(worksheet.id);
    if (readWorksheetProgress()[worksheet.id] !== "completed") {
      writeWorksheetState(worksheet.id, "viewed");
      saveLessonForStudent(worksheet.id, "viewed");
    }
    setCompleted(readWorksheetProgress()[worksheet.id] === "completed");
  }, [worksheet.id, locked]);

  // Self-paced students get no countdowns at all; extra time scales every activity.
  const tasks = useMemo(
    () =>
      extraTime === "self"
        ? []
        : timedTasks(worksheet.blocks).map((task) => ({ ...task, minutes: scaledMinutes(task.minutes, extraTime) ?? task.minutes })),
    [worksheet.blocks, extraTime],
  );
  const paceLabel = EXTRA_TIME_OPTIONS.find((option) => option.value === extraTime)?.label;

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
    saveLessonForStudent(worksheet.id, checked ? "completed" : "viewed");
    if (checked) {
      recordSessionLessonCompleted(worksheet.id);
    } else {
      removeSessionLessonCompleted(worksheet.id);
    }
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
            About {extraTime === "self" ? worksheet.estimated_minutes : scaledMinutes(worksheet.estimated_minutes, extraTime)} minutes, reading has no timer, take it at your own pace
            {extraTime !== "none" && <span className="block mt-1">Set up for you: {paceLabel}. You can change this in the Student Hub.</span>}
          </p>
        </div>
      </section>

      {locked && (
        <div className="mx-auto max-w-4xl px-6">
          <div className="mt-8 rounded-2xl card-surface p-6">
            <h2 className="flex items-center gap-2 font-display font-bold"><Lock className="size-6 shrink-0 text-secondary" /> This lesson is part of a paid course</h2>
            <p className="mt-3">It is part of {enrolmentLabel(lessonEnrolment(worksheet) ?? "")}. The first lesson of every course, the revision cards and the interactive labs are free for everyone to try.</p>
            <p className="mt-3 text-muted-foreground">To carry on, ask to enrol and Nadia will email you. If you already have a code and still see this, it does not include this course or module yet, so message Nadia and she can add it.</p>
            {lessonEnrolment(worksheet) && <div className="mt-5"><EnrolRequestBox enrolment={lessonEnrolment(worksheet) ?? ""} courseLabel={enrolmentLabel(lessonEnrolment(worksheet) ?? "")} /></div>}
            <div className="mt-4"><StudentCodeBox /></div>
            <Button asChild variant="outline" className="mt-5"><Link to="/student-hub"><ArrowLeft /> Back to the Student Hub</Link></Button>
          </div>
        </div>
      )}

      {!locked && <div className="mx-auto max-w-4xl px-6">
        {tasks.length > 0 && (
          <p className="pt-4 text-sm">
            {worksheet.blocks.some(isReadingBlock) && "Start with the reading and diagrams below, at your own pace. "}
            This lesson has {tasks.length} gentle {tasks.length === 1 ? "task" : "tasks"}, about {Math.round(tasks.reduce((sum, task) => sum + task.minutes, 0))} minutes in total.
          </p>
        )}
        {(tasks.length > 0 || worksheet.blocks.some(isReadingBlock) || worksheet.blocks.some((block) => block.kind === "scavenger")) && (
          <div data-lesson-toolbar className="sticky top-16 z-40 bg-background">
            <TaskTimerBar tasks={tasks} activeId={activeTaskId} onStartTask={setActiveTaskId} hasReading={worksheet.blocks.some(isReadingBlock)} />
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
            onTaskClick={extraTime === "self" ? undefined : setActiveTaskId}
            extraTime={extraTime}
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

        <LessonConfidencePrompt lessonId={worksheet.id} slug={worksheet.slug} description={worksheet.description ?? ""} />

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
      </div>}
    </div>
  );
}
