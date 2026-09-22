import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { Check, CheckCircle2, ChevronDown, Clock3, Eye, Leaf, Lightbulb, Pause, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EXAM_BOARDS, HUB_SUBJECT_TABS } from "@/lib/worksheet-taxonomy";
import { readWorksheetProgress, type LessonState } from "@/lib/worksheet-progress";
import { listPublishedWorksheets } from "@/lib/worksheets.functions";

export const Route = createFileRoute("/student-hub")({
  head: () => ({ meta: [
    { title: "Science Curriculum Roadmap | Clumber Academy Student Hub" },
    { name: "description", content: "Explore calm, interactive science lessons by subject, topic and exam board." },
    { property: "og:title", content: "Science Curriculum Roadmap | Clumber Academy" },
    { property: "og:description", content: "A calm curriculum roadmap with interactive science lessons at your pace." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ], links: [{ rel: "canonical", href: "/student-hub" }] }),
  loader: async () => ({ worksheets: await listPublishedWorksheets() }),
  errorComponent: StudentHub,
  component: StudentHub,
});

const prompts = [
  { q: "What is the job of the cell membrane?", hint: "Think about what enters and leaves the cell.", answer: "It controls the movement of substances into and out of the cell." },
  { q: "Where does aerobic respiration happen?", hint: "Look for the cell structure that releases energy.", answer: "Most aerobic respiration happens in the mitochondria." },
  { q: "What does the nucleus contain?", hint: "This material carries instructions for the cell.", answer: "The nucleus contains genetic material (DNA)." },
];

function StudentHub() {
  const worksheets = Route.useLoaderData({ select: (data) => data?.worksheets ?? [] });
  const [subject, setSubject] = useState<string>("GCSE Biology");
  const [board, setBoard] = useState<string>("All Boards");
  const [openChapters, setOpenChapters] = useState<string[]>([]);
  const [progress, setProgress] = useState<Record<string, LessonState>>({});
  const [active, setActive] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);
  const [notes, setNotes] = useState("");

  useEffect(() => {
    const sync = () => setProgress(readWorksheetProgress());
    sync();
    window.addEventListener("storage", sync);
    window.addEventListener("clumber-worksheet-progress", sync);
    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener("clumber-worksheet-progress", sync);
    };
  }, []);

  const visible = useMemo(() => worksheets.filter((sheet) => {
    const subjects = sheet.subjects.length ? sheet.subjects : [sheet.subject];
    const subjectOk = subject === "All" || subjects.includes(subject);
    const boards = sheet.exam_boards;
    const boardOk = board === "All Boards" || boards.length === 0 || boards.includes("All Boards") || boards.includes(board) || (board.startsWith("AQA ") && boards.includes("AQA"));
    return subjectOk && boardOk;
  }), [worksheets, subject, board]);

  const chapters = useMemo(() => {
    const grouped = new Map<string, typeof visible>();
    visible.forEach((sheet) => {
      const chapter = sheet.chapter_title.trim() || "General";
      grouped.set(chapter, [...(grouped.get(chapter) ?? []), sheet]);
    });
    return [...grouped.entries()].map(([title, lessons]) => ({
      title,
      lessons: lessons.sort((a, b) => a.lesson_order - b.lesson_order || a.title.localeCompare(b.title)),
    }));
  }, [visible]);

  useEffect(() => {
    setOpenChapters(chapters.map((chapter) => chapter.title));
  }, [subject, board, chapters.length]);

  const choosePrompt = (index: number) => { setActive(index); setShowHint(false); setShowAnswer(false); setNotes(""); };
  const prompt = prompts[active] ?? prompts[0];
  if (!prompt) return null;

  return <div>
    <section className="bg-secondary py-14 text-secondary-foreground"><div className="mx-auto max-w-7xl px-5 sm:px-6"><p className="text-xs">Student Hub</p><h1 className="mt-4 max-w-4xl text-4xl font-extrabold sm:text-6xl">Your science curriculum, one calm step at a time.</h1><p className="mt-5 max-w-2xl text-lg leading-relaxed text-secondary-foreground/85">Choose a subject and exam board, then open any lesson that feels useful today. Viewed and completed markers stay private on this device.</p></div></section>
    <section className="mx-auto max-w-7xl px-5 py-14 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4"><div><h2 className="font-display text-3xl font-extrabold">Curriculum roadmap</h2><p className="mt-2 max-w-2xl text-muted-foreground">Topics are grouped into chapters, with short lessons you can revisit whenever you like.</p></div></div>
      <div className="mt-7 border-y border-primary/15 py-6">
        <p className="text-sm font-semibold">Choose your subject</p>
        <div className="mt-3 flex gap-2 overflow-x-auto pb-2">{HUB_SUBJECT_TABS.filter((tab) => tab !== "All").map((tab) => <Button key={tab} variant={subject === tab ? "default" : "ghost"} className="shrink-0" onClick={() => setSubject(tab)}>{tab}</Button>)}</div>
        <p className="mt-5 text-sm font-semibold">Select your exam board</p>
        <div className="mt-3 flex flex-wrap gap-2">{EXAM_BOARDS.map((option) => <Button key={option} variant={board === option ? "brand" : "ghost"} size="sm" aria-pressed={board === option} onClick={() => setBoard(option)}>{option}</Button>)}</div>
      </div>
      {chapters.length === 0 ? <p className="mt-8 border-l-4 border-secondary bg-card p-6 text-muted-foreground">Nothing here just yet for that choice. Try another exam board.</p> : <div className="mt-8 grid gap-5">{chapters.map((chapter, chapterIndex) => {
        const open = openChapters.includes(chapter.title);
        return <section key={chapter.title} className="overflow-hidden rounded-lg border border-primary/15 bg-card">
          <button type="button" className="flex w-full items-center justify-between gap-4 p-5 text-left sm:p-6" aria-expanded={open} onClick={() => setOpenChapters((current) => current.includes(chapter.title) ? current.filter((item) => item !== chapter.title) : [...current, chapter.title])}>
            <span><span className="text-xs text-secondary">Topic {chapterIndex + 1}</span><span className="mt-1 block font-display text-xl font-bold sm:text-2xl">{chapter.title}</span><span className="mt-1 block text-sm text-muted-foreground">{chapter.lessons.length} {chapter.lessons.length === 1 ? "lesson" : "lessons"}</span></span><ChevronDown className={`size-5 shrink-0 transition-transform ${open ? "rotate-180" : ""}`} />
          </button>
          {open && <div className="border-t border-primary/10 p-3 sm:p-4"><div className="grid gap-2">{chapter.lessons.map((sheet, lessonIndex) => {
            const state = progress[sheet.id];
            const lessonNumber = sheet.lesson_number || `${chapterIndex + 1}.${lessonIndex + 1}`;
            return <Link key={sheet.id} to="/worksheets/$id" params={{ id: sheet.id }} className="group grid gap-3 rounded-lg border border-transparent bg-background p-4 transition-colors hover:border-secondary/40 sm:grid-cols-[1fr_auto] sm:items-center sm:p-5">
              <div className="min-w-0"><div className="flex items-start gap-3"><span className="shrink-0 font-display text-lg font-bold text-secondary">{lessonNumber}</span><div><h3 className="font-display text-lg font-bold group-hover:text-secondary">{sheet.title}</h3>{sheet.description && <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{sheet.description}</p>}</div></div><div className="mt-3 flex flex-wrap items-center gap-2 pl-0 text-xs text-muted-foreground sm:pl-11"><span className="inline-flex items-center gap-1"><Clock3 className="size-3.5" /> {sheet.estimated_minutes} mins</span>{(sheet.exam_boards.length ? sheet.exam_boards : ["All Boards"]).map((tag) => <span key={tag} className="rounded-full border border-primary/15 px-2 py-1">{tag}</span>)}</div></div>
              <span className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground">{state === "completed" ? <><CheckCircle2 className="size-4 text-primary" /> Completed</> : state === "viewed" ? <><Eye className="size-4" /> Viewed</> : "Open lesson"}</span>
            </Link>;
          })}</div></div>}
        </section>;
      })}</div>}
    </section>
    <section className="mx-auto max-w-7xl px-5 pb-14 sm:px-6"><div className="grid gap-5 lg:grid-cols-[320px_minmax(0,1fr)]"><aside className="rounded-lg bg-card p-5"><p className="text-xs text-muted-foreground">Cell biology · quick prompts</p><div className="mt-4 grid gap-2">{prompts.map((item,index) => <Button key={item.q} variant={active === index ? "default" : "ghost"} className="h-auto min-h-14 justify-between whitespace-normal px-4 py-3 text-left" onClick={() => choosePrompt(index)}><span>Prompt {index+1}</span>{active === index && <Check className="shrink-0"/>}</Button>)}</div><div className="mt-6 border-t border-primary/10 pt-5"><p className="flex items-center gap-2 text-sm font-semibold"><Pause className="size-4"/> A pause is always allowed.</p></div></aside><article className="rounded-lg bg-primary p-6 text-primary-foreground sm:p-10"><p className="text-xs text-secondary">Think it through</p><h2 className="mt-5 max-w-2xl text-3xl font-bold">{prompt.q}</h2><label htmlFor="idea" className="mt-8 block font-semibold">Your idea</label><textarea id="idea" value={notes} onChange={(event) => setNotes(event.target.value)} placeholder="Words, bullet points or a quick explanation…" className="mt-3 min-h-40 w-full resize-y rounded-lg border border-primary-foreground/20 bg-primary-foreground/10 p-4 text-primary-foreground placeholder:text-primary-foreground/55 focus-visible:outline-none"/><div className="mt-4 flex flex-wrap gap-3"><Button variant="inverse" onClick={() => setShowHint(!showHint)}><Lightbulb /> {showHint ? "Hide hint" : "Show a hint"}</Button><Button variant="brand" onClick={() => setShowAnswer(!showAnswer)}><Leaf /> {showAnswer ? "Hide example" : "See an example"}</Button><Button variant="ghost" className="text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground" onClick={() => setNotes("")}><RotateCcw /> Clear notes</Button></div>{showHint && <div className="mt-5 rounded-lg border border-primary-foreground/15 bg-primary-foreground/10 p-5"><p>{prompt.hint}</p></div>}{showAnswer && <div className="mt-5 rounded-lg bg-background p-5 text-foreground"><p>{prompt.answer}</p></div>}</article></div></section>
  </div>;
}