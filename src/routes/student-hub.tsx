import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { CheckCircle2, ChevronDown, Clock3, Eye, ListChecks, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { RAG_SAVED_EVENT, readSavedRag, removeSavedRag, type SavedRag } from "@/lib/rag-saved";
import {
  compareLessons,
  EXAM_BOARDS,
  GCSE_SCIENCE_FILTERS,
  HUB_LEVELS,
  isHigherOnly,
  isTripleOnly,
  KS3_YEARS,
  LEVEL_SUBJECTS,
  type HubLevel,
} from "@/lib/worksheet-taxonomy";
import { readWorksheetProgress, type LessonState } from "@/lib/worksheet-progress";
import { listPublishedWorksheets } from "@/lib/worksheets.functions";
import { listPublishedRevisionCards } from "@/lib/revision-cards.functions";
import { RevisionCardsPanel } from "@/components/revision-cards-panel";

export const Route = createFileRoute("/student-hub")({
  head: () => ({ meta: [
    { title: "Science Curriculum Roadmap | Clumber Academy Student Hub" },
    { name: "description", content: "Explore calm, interactive science lessons by level, subject and exam board." },
    { property: "og:title", content: "Science Curriculum Roadmap | Clumber Academy" },
    { property: "og:description", content: "A calm curriculum roadmap with interactive science lessons at your pace." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ], links: [{ rel: "canonical", href: "/student-hub" }] }),
  loader: async () => {
    const [worksheets, cards] = await Promise.all([listPublishedWorksheets(), listPublishedRevisionCards().catch(() => [])]);
    return { worksheets, cards };
  },
  errorComponent: StudentHub,
  component: StudentHub,
});


function StudentHub() {
  const worksheets = Route.useLoaderData({ select: (data) => data?.worksheets ?? [] });
  const cards = Route.useLoaderData({ select: (data) => data?.cards ?? [] });
  const [hubTab, setHubTab] = useState<"roadmap" | "cards">("roadmap");
  const [level, setLevel] = useState<HubLevel>("GCSE Science");
  const [science, setScience] = useState<string>("All sciences");
  const [year, setYear] = useState<string>("All years");
  const [board, setBoard] = useState<string>("All Boards");
  const [includeHigher, setIncludeHigher] = useState(false);
  const [includeTriple, setIncludeTriple] = useState(false);
  const [openChapters, setOpenChapters] = useState<string[]>([]);
  const [progress, setProgress] = useState<Record<string, LessonState>>({});
  const [savedChecklists, setSavedChecklists] = useState<SavedRag[]>([]);

  useEffect(() => {
    const sync = () => setProgress(readWorksheetProgress());
    const syncRag = () => setSavedChecklists(readSavedRag());
    sync();
    syncRag();
    window.addEventListener("storage", sync);
    window.addEventListener("clumber-worksheet-progress", sync);
    window.addEventListener("storage", syncRag);
    window.addEventListener(RAG_SAVED_EVENT, syncRag);
    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener("clumber-worksheet-progress", sync);
      window.removeEventListener("storage", syncRag);
      window.removeEventListener(RAG_SAVED_EVENT, syncRag);
    };
  }, []);

  const visible = useMemo(() => worksheets.filter((sheet) => {
    const subjects = sheet.subjects.length ? sheet.subjects : [sheet.subject];
    const levelOk = subjects.some((item) => LEVEL_SUBJECTS[level].includes(item));
    const scienceOk = level !== "GCSE Science" || science === "All sciences" || subjects.includes(`GCSE ${science}`);
    const yearOk = level !== "KS3 Science" || year === "All years" || sheet.year_group === year;
    const boards = sheet.exam_boards;
    const boardOk = board === "All Boards" || boards.length === 0 || boards.includes("All Boards") || boards.includes(board);
    const scopeOk =
      level !== "GCSE Science" ||
      ((includeHigher || !isHigherOnly(sheet.tiers)) && (includeTriple || !isTripleOnly(sheet.science_types)));
    return levelOk && scienceOk && yearOk && boardOk && scopeOk;
  }), [worksheets, level, science, year, board, includeHigher, includeTriple]);

  const chapters = useMemo(() => {
    const grouped = new Map<string, { title: string; year: string; lessons: typeof visible }>();
    visible.forEach((sheet) => {
      const chapter = sheet.chapter_title.trim() || "General";
      const sheetYear = level === "KS3 Science" ? sheet.year_group : "";
      const key = `${sheetYear}||${chapter}`;
      const existing = grouped.get(key);
      if (existing) existing.lessons.push(sheet);
      else grouped.set(key, { title: chapter, year: sheetYear, lessons: [sheet] });
    });
    const yearRank = (value: string) => {
      const index = KS3_YEARS.indexOf(value as (typeof KS3_YEARS)[number]);
      return index === -1 ? KS3_YEARS.length : index;
    };
    return [...grouped.values()]
      .map((group) => ({ ...group, lessons: [...group.lessons].sort(compareLessons) }))
      .sort((a, b) => yearRank(a.year) - yearRank(b.year) || compareLessons(a.lessons[0]!, b.lessons[0]!));
  }, [visible, level]);

  useEffect(() => {
    setOpenChapters(chapters.map((chapter) => `${chapter.year}||${chapter.title}`));
  }, [level, science, year, board, includeHigher, includeTriple, chapters.length]);

  return <div>
    <section className="border-b border-secondary/15 bg-secondary/10 py-14"><div className="mx-auto max-w-7xl px-5 sm:px-6"><p className="text-xs text-secondary">Student Hub</p><h1 className="mt-4 max-w-4xl font-extrabold text-primary">Your science curriculum, one calm step at a time.</h1><p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted-foreground">Choose your level, then open any lesson that feels useful today. Viewed and completed markers stay private on this device.</p></div></section>
    <div className="mx-auto max-w-7xl px-5 pt-8 sm:px-6"><div role="tablist" aria-label="Student Hub sections" className="flex flex-wrap gap-2">
      <Button role="tab" size="lg" aria-selected={hubTab === "roadmap"} variant={hubTab === "roadmap" ? "default" : "ghost"} onClick={() => setHubTab("roadmap")}>Curriculum roadmap</Button>
      <Button role="tab" size="lg" aria-selected={hubTab === "cards"} variant={hubTab === "cards" ? "default" : "ghost"} onClick={() => setHubTab("cards")}>Revision cards</Button>
    </div></div>
    {hubTab === "cards" ? <section className="mx-auto max-w-7xl px-5 py-10 sm:px-6"><h2 className="font-display font-extrabold">Revision cards</h2><p className="mt-2 mb-6 max-w-2xl text-muted-foreground">Flip a card, then rate how you feel about it. Come back to your red and amber cards whenever you like.</p><RevisionCardsPanel cards={cards} /></section> :
    <section className="mx-auto max-w-7xl px-5 py-14 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4"><div><h2 className="font-display font-extrabold">Curriculum roadmap</h2><p className="mt-2 max-w-2xl text-muted-foreground">Topics are grouped into chapters, with short lessons you can revisit whenever you like.</p></div></div>
      <div className="mt-7 border-y border-primary/15 py-6">
        <p className="text-sm font-semibold">Choose your level</p>
        <div className="mt-3 flex gap-2 overflow-x-auto pb-2">{HUB_LEVELS.map((tab) => <Button key={tab} size="lg" variant={level === tab ? "default" : "ghost"} className="shrink-0" aria-pressed={level === tab} onClick={() => { setLevel(tab); setScience("All sciences"); setYear("All years"); }}>{tab}</Button>)}</div>
        {level === "KS3 Science" && <>
          <p className="mt-5 text-sm font-semibold">Choose your year</p>
          <div className="mt-3 flex flex-wrap gap-2">{["All years", ...KS3_YEARS].map((option) => <Button key={option} variant={year === option ? "default" : "ghost"} size="sm" aria-pressed={year === option} onClick={() => setYear(option)}>{option}</Button>)}</div>
        </>}
        {level === "GCSE Science" && <>
          <p className="mt-5 text-sm font-semibold">Narrow to a science (optional)</p>
          <div className="mt-3 flex flex-wrap gap-2">{GCSE_SCIENCE_FILTERS.map((option) => <Button key={option} variant={science === option ? "default" : "ghost"} size="sm" aria-pressed={science === option} onClick={() => setScience(option)}>{option}</Button>)}</div>
          <div className="mt-6 rounded-lg border border-primary/15 bg-card p-4">
            <p className="text-sm font-semibold">Studying Higher Tier or Triple (Separate) Science?</p>
            <p className="mt-1 text-sm text-muted-foreground">The calm core view shows Combined Science, Foundation tier. Switch these on to reveal your extension topics, clearly badged so you always know what is extra.</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Button variant={includeHigher ? "brand" : "ghost"} size="sm" aria-pressed={includeHigher} onClick={() => setIncludeHigher((on) => !on)}>
                {includeHigher ? "Higher Tier content: on" : "Include Higher Tier content"}
              </Button>
              <Button variant={includeTriple ? "default" : "ghost"} size="sm" aria-pressed={includeTriple} onClick={() => setIncludeTriple((on) => !on)}>
                {includeTriple ? "Triple Science content: on" : "Include Triple Science content"}
              </Button>
            </div>
          </div>
        </>}
        <p className="mt-5 text-sm font-semibold">Exam board (optional, leave on All Boards if unsure)</p>
        <div className="mt-3 flex flex-wrap gap-2">{EXAM_BOARDS.map((option) => <Button key={option} variant={board === option ? "brand" : "ghost"} size="sm" aria-pressed={board === option} onClick={() => setBoard(option)}>{option}</Button>)}</div>
      </div>
      {chapters.length === 0 ? <p className="mt-8 rounded-lg border border-primary/10 bg-chapter p-6 text-muted-foreground">Lessons for this specification are being crafted! In the meantime, explore our core topics above.</p> : <div className="mt-8 grid gap-5">{chapters.map((chapter, chapterIndex) => {
        const chapterKey = `${chapter.year}||${chapter.title}`;
        const open = openChapters.includes(chapterKey);
        return <section key={chapterKey} className="overflow-hidden rounded-lg border border-primary/10 bg-chapter shadow-sm">
          <button type="button" className="flex w-full items-center justify-between gap-4 p-5 text-left sm:p-6" aria-expanded={open} onClick={() => setOpenChapters((current) => current.includes(chapterKey) ? current.filter((item) => item !== chapterKey) : [...current, chapterKey])}>
            <span><span className="text-xs text-secondary">{chapter.year ? `${chapter.year} · ` : ""}Topic {chapterIndex + 1}</span><span className="mt-1 block font-display text-xl font-bold">{chapter.title}</span><span className="mt-1 block text-sm text-muted-foreground">{chapter.lessons.length} {chapter.lessons.length === 1 ? "lesson" : "lessons"}</span></span><ChevronDown className={`size-5 shrink-0 transition-transform ${open ? "rotate-180" : ""}`} />
          </button>
          {open && <div className="border-t border-primary/10 p-3 sm:p-4"><div className="grid gap-2">{chapter.lessons.map((sheet, lessonIndex) => {
            const state = progress[sheet.id];
            const lessonNumber = sheet.lesson_number || `${chapterIndex + 1}.${lessonIndex + 1}`;
            return <Link key={sheet.id} to="/worksheets/$id" params={{ id: sheet.id }} className="group grid gap-3 rounded-lg border border-transparent bg-background p-4 transition-colors hover:border-secondary/40 sm:grid-cols-[1fr_auto] sm:items-center sm:p-5">
              <div className="min-w-0"><div className="flex items-start gap-3"><span className="shrink-0 font-display text-lg font-bold text-secondary">{lessonNumber}</span><div><h3 className="font-display font-bold group-hover:text-secondary">{sheet.title}</h3>{sheet.description && <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{sheet.description}</p>}</div></div><div className="mt-3 flex flex-wrap items-center gap-2 pl-0 text-xs text-muted-foreground sm:pl-11"><span className="inline-flex items-center gap-1 rounded-full border border-primary/15 px-2 py-1"><Clock3 className="size-3.5" /> {sheet.estimated_minutes} mins</span>{isHigherOnly(sheet.tiers) && <span className="rounded-full bg-secondary px-2 py-1 font-semibold text-secondary-foreground">Higher Tier</span>}{isTripleOnly(sheet.science_types) && <span className="rounded-full bg-primary px-2 py-1 font-semibold text-primary-foreground">Triple Science</span>}{(sheet.exam_boards.length ? sheet.exam_boards : ["All Boards"]).map((tag) => <span key={tag} className="rounded-full border border-primary/15 px-2 py-1">{tag}</span>)}</div></div>
              <span className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground">{state === "completed" ? <><CheckCircle2 className="size-4 text-primary" /> Completed</> : state === "viewed" ? <><Eye className="size-4" /> Viewed</> : "Open lesson"}</span>
            </Link>;
          })}</div></div>}
        </section>;
      })}</div>}

      {savedChecklists.length > 0 && (
        <section aria-labelledby="saved-checklists" className="mt-12">
          <div className="flex items-center gap-3">
            <ListChecks className="size-5 text-secondary" />
            <h2 id="saved-checklists" className="font-display font-extrabold">Your saved checklists</h2>
          </div>
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
            Confidence checklists you saved from worksheets, kept privately on this device. Open one to see it again or update it.
          </p>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {savedChecklists.map((entry) => (
              <div key={entry.blockId} className="flex flex-col gap-3 rounded-lg border border-primary/10 bg-card p-5">
                <div>
                  <p className="text-xs text-muted-foreground">{entry.worksheetTitle}</p>
                  <h3 className="mt-1 font-display font-bold">{entry.blockTitle}</h3>
                  <p className="mt-2 flex flex-wrap gap-2 text-xs">
                    <span className="rounded-full border border-primary/40 bg-primary/15 px-2 py-1 text-primary">{entry.counts.green} feeling good</span>
                    <span className="rounded-full border border-secondary-bright/50 bg-secondary-bright/15 px-2 py-1 text-secondary">{entry.counts.amber} getting there</span>
                    <span className="rounded-full border border-secondary bg-secondary px-2 py-1 text-secondary-foreground">{entry.counts.red} not yet</span>
                  </p>
                </div>
                <div className="mt-auto flex flex-wrap gap-2">
                  <Button asChild variant="brand" size="sm">
                    <Link to="/worksheets/$id" params={{ id: entry.worksheetId }}>Open worksheet</Link>
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => removeSavedRag(entry.blockId)}>
                    <Trash2 /> Remove
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </section>}
  </div>;
}
