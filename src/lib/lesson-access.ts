import { COURSES } from "./courses";

type LessonRef = { subject: string; subjects: string[]; chapter_title: string; lesson_number: string };
const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

/** The enrolment a lesson needs, or null when it is open to everyone. Only modular (paid) courses lock, and their very first lesson stays a free taster. */
export const lessonEnrolment = (lesson: LessonRef): string | null => {
  const subjects: string[] = lesson.subjects.length ? lesson.subjects : [lesson.subject];
  for (const course of COURSES) {
    if (!course.modules || !subjects.includes(course.level)) continue;
    const index = course.modules.findIndex((module) => module.topics.some((topic) => same(topic, lesson.chapter_title)));
    const firstTopic = course.modules[0]?.topics[0] ?? "";
    if (same(firstTopic, lesson.chapter_title) && lesson.lesson_number.trim() === "1.1") return null;
    return `${course.id}:${Math.max(index, 0) + 1}`;
  }
  return null;
};

export const lessonUnlocked = (lesson: LessonRef, modules: readonly string[]) => {
  const needed = lessonEnrolment(lesson);
  return !needed || modules.includes(needed);
};

/** Planned study time of completed lessons, for the progress report. It never counts time a tab was simply left open. */
export const guidedTimeLabel = (minutes: number) => {
  const hours = Math.floor(minutes / 60);
  const rest = Math.round(minutes % 60);
  if (minutes <= 0) return "none yet";
  const parts = [hours ? `${hours} ${hours === 1 ? "hour" : "hours"}` : "", rest ? `${rest} minutes` : ""].filter(Boolean);
  return `about ${parts.join(" ")}`;
};
