import { COURSES } from "./courses";
import type { LessonState } from "./worksheet-progress";

/** What a student can be enrolled on: each module of a modular course, or the whole course. */
export const ENROLMENT_OPTIONS: { id: string; label: string }[] = COURSES.flatMap((course) =>
  course.modules
    ? course.modules.map((module, index) => ({ id: `${course.id}:${index + 1}`, label: `${course.title}, Module ${index + 1}: ${module.title}` }))
    : [{ id: course.id, label: course.title }]);

export const enrolmentLabel = (id: string) => ENROLMENT_OPTIONS.find((option) => option.id === id)?.label ?? id;

const WORDS = ["FOX", "OWL", "FERN", "MOSS", "WREN", "OTTER", "MAPLE", "ACORN", "HERON", "BIRCH", "CLOVER", "FINCH", "HAZEL", "ROBIN", "WILLOW", "BADGER", "CEDAR", "DAISY", "HARE", "LARK", "PINE", "RIVER", "STAR", "MOON", "PEBBLE", "MEADOW", "SWIFT", "THISTLE", "IVY", "ELM", "COMET", "CORAL"];

/** Personal access code such as FOX-MAPLE-4821, built from four random numbers the caller supplies. */
export const buildStudentCode = (random: readonly number[]) => {
  const word = (value: number | undefined) => WORDS[(value ?? 0) % WORDS.length] ?? "FOX";
  const number = 1000 + (((random[2] ?? 0) * 256 + (random[3] ?? 0)) % 9000);
  return `${word(random[0])}-${word(random[1])}-${number}`;
};

/** Students may type their code in any case, with spaces or without dashes around it. */
export const normaliseStudentCode = (value: string) => value.trim().toUpperCase().replace(/\s+/g, "-").replace(/-+/g, "-").slice(0, 40);

/** Joining a device to an account never loses a tick: a completed lesson on either side stays completed. */
export const mergeProgress = (local: Record<string, LessonState>, remote: Record<string, LessonState>) => {
  const merged: Record<string, LessonState> = { ...remote };
  for (const [id, state] of Object.entries(local)) if (state === "completed" || !merged[id]) merged[id] = state;
  return merged;
};
