import type { SpecRating } from "./spec-confidence";

/** The three sizes of revision session. Any size counts as a win, so none is marked as the target. */
export const MENU_COURSES = [
  { id: "starter", name: "Starter", time: "2 to 3 minutes", idea: "Flip two or three revision cards on one focus point. On a low-energy day, a Starter is a full win." },
  { id: "main", name: "Main course", time: "5 to 7 minutes", idea: "Run the cards for one focus point, then explain it out loud or try a matching lab." },
  { id: "feast", name: "The Feast", time: "10 to 15 minutes", idea: "Go back over a whole focus topic, then rate it again on your RAG sheet." },
] as const;

/** This week's focus: at most three points, "Not quite yet" before "Almost there", each least recently rated first. */
export const focusCodes = (groups: Record<SpecRating, string[]>, max = 3) => [...groups.notyet, ...groups.almost].slice(0, max);
