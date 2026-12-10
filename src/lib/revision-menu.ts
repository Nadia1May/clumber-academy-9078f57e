import type { SpecRating } from "./spec-confidence";
import { compareLessons } from "./worksheet-taxonomy";

/** The three sizes of revision session. Any size counts as a win, so none is marked as the target. */
export const MENU_COURSES = [
  { id: "starter", name: "Starter", time: "2 to 3 minutes", idea: "Flip two or three revision cards on one focus point. On a low-energy day, a Starter is a full win." },
  { id: "main", name: "Main course", time: "5 to 7 minutes", idea: "Run the cards for one focus point, then explain it out loud or try a matching lab." },
  { id: "feast", name: "The Feast", time: "10 to 15 minutes", idea: "Go back over a whole focus topic, then rate it again on your RAG sheet." },
] as const;

type RagLesson = { id: string; lesson_number?: string; title?: string };

/** Print lesson objectives in curriculum order, whatever order the course query returned. */
export const orderRagRows = <T extends { lessonId?: string }>(rows: [string, T][], lessons: RagLesson[]) => {
  const rank = new Map([...lessons].sort((a, b) => compareLessons(
    { lesson_number: a.lesson_number ?? "", lesson_order: 0, title: a.title ?? "" },
    { lesson_number: b.lesson_number ?? "", lesson_order: 0, title: b.title ?? "" },
  )).map((lesson, index) => [lesson.id, index]));
  return [...rows].sort(([codeA, a], [codeB, b]) => {
    const aRank = a.lessonId ? rank.get(a.lessonId) : undefined;
    const bRank = b.lessonId ? rank.get(b.lessonId) : undefined;
    if (aRank === undefined && bRank === undefined) return 0;
    return (aRank ?? Number.POSITIVE_INFINITY) - (bRank ?? Number.POSITIVE_INFINITY)
      || codeA.localeCompare(codeB, undefined, { numeric: true });
  });
};

/** This week's focus: at most three points, "Not quite yet" before "Almost there", each least recently rated first. */
export const focusCodes = (groups: Record<SpecRating, string[]>, max = 3) => [...groups.notyet, ...groups.almost].slice(0, max);
