import { useState, type ReactNode } from "react";
import { ChevronDown, ChevronsDownUp, ChevronsUpDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { CurriculumChapter } from "@/lib/curriculum-structure";
import { isHigherOnly, isTripleOnly } from "@/lib/worksheet-taxonomy";

export function CurriculumTree({ chapters, renderLessons, openYears = false, hideGroupHeaders = false }: {
  /** Start with the year groups open, used when a student has picked one section. */
  openYears?: boolean;
  /** Focused sections already identify the year and course above the lesson list. */
  hideGroupHeaders?: boolean;
  chapters: CurriculumChapter[];
  renderLessons: (chapter: CurriculumChapter, index: number) => ReactNode;
}) {
  const [expanded, setExpanded] = useState<Set<string>>(() => new Set(openYears ? chapters.map((c) => JSON.stringify([c.subject, c.year, c.board])) : []));
  const toggle = (key: string) => setExpanded((current) => {
    const next = new Set(current);
    if (next.has(key)) next.delete(key); else next.add(key);
    return next;
  });
  const groups = new Map<string, CurriculumChapter[]>();
  chapters.forEach((chapter) => {
    const key = JSON.stringify([chapter.subject, chapter.year, chapter.board]);
    const current = groups.get(key);
    if (current) current.push(chapter); else groups.set(key, [chapter]);
  });
  return <div className="grid gap-5">
    <div className="flex flex-wrap justify-end gap-2">
      <Button variant="ghost" onClick={() => setExpanded(new Set([...groups.keys(), ...chapters.map((c) => c.key)]))}><ChevronsUpDown /> Expand all</Button>
      <Button variant="ghost" onClick={() => setExpanded(new Set())}><ChevronsDownUp /> Collapse all</Button>
    </div>
    {[...groups].map(([key, items]) => {
      const first = items[0];
      if (!first) return null;
      const yearOpen = expanded.has(key);
      const content = <div className="grid gap-4">{items.map((chapter) => {
        const open = expanded.has(chapter.key);
        const higher = chapter.topic?.higher_only || chapter.lessons.some((lesson) => isHigherOnly(lesson.tiers));
        const triple = chapter.topic?.triple_only || chapter.lessons.some((lesson) => isTripleOnly(lesson.science_types));
        return <section key={chapter.key} className="overflow-hidden rounded-2xl border border-primary/15 bg-chapter shadow-card">
          <Button variant="ghost" aria-expanded={open} onClick={() => toggle(chapter.key)} className="h-auto min-h-16 w-full justify-between gap-4 whitespace-normal rounded-none p-5 text-left sm:p-6">
            <span className="min-w-0"><span className="block font-display text-xl font-bold">{chapter.title}</span>
              <span className="mt-2 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                <span>{chapter.lessons.length} {chapter.lessons.length === 1 ? "lesson" : "lessons"}</span>
                {higher && <span className="rounded-full bg-secondary px-2 py-1 text-secondary-foreground">Includes Higher Tier</span>}
                {triple && <span className="rounded-full bg-primary px-2 py-1 text-primary-foreground">Includes Triple Science</span>}
              </span>
            </span><ChevronDown className={`shrink-0 transition-transform motion-reduce:transition-none ${open ? "rotate-180" : ""}`} />
          </Button>
          {open && <div className="border-t border-primary/15 p-3 sm:p-5">{renderLessons(chapter, chapters.indexOf(chapter))}</div>}
        </section>;
      })}</div>;
      return <section key={key} className="grid gap-4">
        {hideGroupHeaders ? content : first.year ? <>
          <Button variant="ghost" aria-expanded={yearOpen} onClick={() => toggle(key)} className="card-surface h-auto min-h-16 w-full justify-between gap-4 whitespace-normal rounded-2xl px-6 py-4 text-left font-display text-xl font-bold">
            <span className="min-w-0">{first.year}<span className="ml-3 text-sm font-normal text-muted-foreground">{first.board}</span></span><ChevronDown className={`shrink-0 ${yearOpen ? "rotate-180" : ""}`} />
          </Button>{yearOpen && content}
        </> : <><h3 className="font-display font-bold">{first.subject} <span className="text-base font-normal text-muted-foreground">· {first.board}</span></h3>{content}</>}
      </section>;
    })}
  </div>;
}