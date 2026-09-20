import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Check, Leaf, Lightbulb, Pause, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EXAM_BOARDS, HUB_SUBJECT_TABS } from "@/lib/worksheet-taxonomy";
import { listPublishedWorksheets } from "@/lib/worksheets.functions";

export const Route = createFileRoute("/student-hub")({
  head: () => ({ meta: [
    { title: "Calm Interactive Worksheets | Clumber Academy Student Hub" },
    { name: "description", content: "Try flexible, low-pressure science activities designed for neurodivergent learners." },
    { property: "og:title", content: "Student Hub | Clumber Academy" },
    { property: "og:description", content: "Calm interactive science worksheets with no scores, timers or comparisons." },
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
  const [active, setActive] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);
  const [notes, setNotes] = useState("");
  const choose = (index: number) => { setActive(index); setShowHint(false); setShowAnswer(false); setNotes(""); };
  const worksheets = Route.useLoaderData({ select: (data) => data?.worksheets ?? [] });
  const [subjectTab, setSubjectTab] = useState<string>("All");
  const [board, setBoard] = useState<string>("All Boards");
  const visible = useMemo(
    () =>
      worksheets.filter((sheet) => {
        const subjects = sheet.subjects.length ? sheet.subjects : [sheet.subject];
        const subjectOk = subjectTab === "All" || subjects.includes(subjectTab);
        const boards = sheet.exam_boards;
        const boardOk = board === "All Boards" || boards.length === 0 || boards.includes("All Boards") || boards.includes(board);
        return subjectOk && boardOk;
      }),
    [worksheets, subjectTab, board],
  );
  const prompt = prompts[active] ?? prompts[0];
  if (!prompt) return null;
  return <div><section className="bg-secondary py-16 text-secondary-foreground"><div className="mx-auto max-w-7xl px-5 sm:px-6"><p className="text-xs">Student Hub</p><h1 className="mt-4 max-w-4xl text-4xl font-extrabold sm:text-6xl">Choose one small thing to explore.</h1><p className="mt-5 max-w-2xl text-lg leading-relaxed text-secondary-foreground/85">There are no scores, timers or progress bars here. Try a prompt, use a hint, write a rough idea, or come back another day.</p></div></section><section className="mx-auto max-w-7xl px-5 pt-14 sm:px-6"><h2 className="font-display text-3xl font-extrabold">Interactive worksheets</h2><p className="mt-3 max-w-2xl text-muted-foreground">Open one when you feel like it. Each worksheet is broken into small parts you can take at your own pace.</p><div className="mt-6 grid gap-5 rounded-lg border border-primary/10 bg-card p-5"><div><p className="text-sm font-semibold">Choose your subject</p><div className="mt-3 flex flex-wrap gap-2">{HUB_SUBJECT_TABS.map((tab) => <button key={tab} type="button" aria-pressed={subjectTab === tab} onClick={() => setSubjectTab(tab)} className={`min-h-11 rounded-lg border px-4 py-2 text-sm transition-colors ${subjectTab === tab ? "border-primary bg-primary font-semibold text-primary-foreground" : "border-primary/15 bg-background hover:border-primary/40"}`}>{tab}</button>)}</div></div><div><p className="text-sm font-semibold">Select your exam board</p><div className="mt-3 flex flex-wrap gap-2">{EXAM_BOARDS.map((option) => <button key={option} type="button" aria-pressed={board === option} onClick={() => setBoard(option)} className={`min-h-11 rounded-full border px-4 py-2 text-sm transition-colors ${board === option ? "border-secondary bg-secondary font-semibold text-secondary-foreground" : "border-primary/15 bg-background hover:border-primary/40"}`}>{option}</button>)}</div></div></div>{visible.length === 0 ? <p className="mt-6 rounded-lg border border-primary/10 bg-card p-6 text-muted-foreground">Nothing here just yet for that choice, try another subject or board.</p> : <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">{visible.map((sheet) => <Link key={sheet.id} to="/worksheets/$id" params={{ id: sheet.id }} className="rounded-lg border border-primary/10 bg-card p-6 transition-colors hover:border-primary/40"><p className="text-xs text-secondary">{(sheet.subjects.length ? sheet.subjects : [sheet.subject]).join(", ")}</p><h3 className="mt-2 font-display text-xl font-bold">{sheet.title}</h3>{sheet.description && <p className="mt-2 text-muted-foreground">{sheet.description}</p>}{(sheet.exam_boards.length > 0 || sheet.tiers.length > 0) && <p className="mt-3 text-xs text-muted-foreground">{[...sheet.exam_boards, ...sheet.science_types, ...sheet.tiers].join(" · ")}</p>}<p className="mt-4 text-sm font-semibold">Open worksheet</p></Link>)}</div>}</section><section className="mx-auto max-w-7xl px-5 py-14 sm:px-6"><div className="grid gap-5 lg:grid-cols-[320px_minmax(0,1fr)]"><aside className="rounded-lg bg-card p-5"><p className="text-xs text-muted-foreground">Cell biology · quick prompts</p><div className="mt-4 grid gap-2">{prompts.map((item,index) => <Button key={item.q} variant={active === index ? "default" : "ghost"} className="h-auto min-h-14 justify-between whitespace-normal px-4 py-3 text-left" onClick={() => choose(index)}><span>Prompt {index+1}</span>{active === index && <Check className="shrink-0"/>}</Button>)}</div><div className="mt-6 border-t border-primary/10 pt-5"><p className="flex items-center gap-2 text-sm font-semibold"><Pause className="size-4"/> A pause is always allowed.</p><p className="mt-2 text-sm text-muted-foreground">You do not need to finish a prompt for the time to count as learning.</p></div></aside><article className="rounded-lg bg-primary p-6 text-primary-foreground sm:p-10"><p className="text-xs text-secondary">Think it through</p><h2 className="mt-5 max-w-2xl text-3xl font-bold">{prompt.q}</h2><label htmlFor="idea" className="mt-8 block font-semibold">Your idea</label><textarea id="idea" value={notes} onChange={(event) => setNotes(event.target.value)} placeholder="Words, bullet points or a quick explanation…" className="mt-3 min-h-40 w-full resize-y rounded-lg border border-primary-foreground/20 bg-primary-foreground/10 p-4 text-primary-foreground placeholder:text-primary-foreground/55 focus-visible:outline-none"/><div className="mt-4 flex flex-wrap gap-3"><Button variant="inverse" onClick={() => setShowHint(!showHint)}><Lightbulb /> {showHint ? "Hide hint" : "Show a hint"}</Button><Button variant="brand" onClick={() => setShowAnswer(!showAnswer)}><Leaf /> {showAnswer ? "Hide example" : "See an example"}</Button><Button variant="ghost" className="text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground" onClick={() => setNotes("")}><RotateCcw /> Clear notes</Button></div>{showHint && <div aria-live="polite" className="mt-5 rounded-lg border border-primary-foreground/15 bg-primary-foreground/10 p-5"><p className="text-xs text-secondary">Gentle hint</p><p className="mt-2">{prompt.hint}</p></div>}{showAnswer && <div aria-live="polite" className="mt-5 rounded-lg bg-background p-5 text-foreground"><p className="text-xs text-secondary">One possible answer</p><p className="mt-2">{prompt.answer}</p><p className="mt-3 text-sm text-muted-foreground">Your wording does not need to match this exactly.</p></div>}</article></div><div className="mt-6 grid gap-4 md:grid-cols-3">{[["Pick any prompt","Start wherever your interest or energy takes you today."],["Use what helps","Hints and examples are available when useful, not held back as rewards."],["No comparison","Activities focus on understanding, not grades, streaks or speed."]].map(([title,text]) => <div key={title} className="rounded-lg border border-primary/10 p-6"><h3 className="text-lg font-bold">{title}</h3><p className="mt-2 text-muted-foreground">{text}</p></div>)}</div></section></div>;
}