import { COURSES, type Course } from "./courses";
import { LEVEL_SUBJECTS } from "./worksheet-taxonomy";

/** The sample lesson anyone can open, wherever it sits in its course. */
export const FREE_SAMPLE_LESSON_ID = "5d8e01e9-5a1a-4149-a0c9-70f28ce3e56f";

type LessonRef = { id?: string; subject: string; subjects: string[]; chapter_title: string; lesson_number: string };
const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

const firstTopic = (course: Course) => course.modules?.[0]?.topics[0] ?? course.years?.[0]?.sciences[0]?.topics[0] ?? "";

/** The enrolment a lesson needs, or null when it is open to everyone. Every course locks, and only its very first lesson stays a free taster. */
export const lessonEnrolment = (lesson: LessonRef): string | null => {
  if (lesson.id === FREE_SAMPLE_LESSON_ID) return null;
  const subjects: string[] = lesson.subjects.length ? lesson.subjects : [lesson.subject];
  const number = lesson.lesson_number.trim();
  for (const course of COURSES) {
    if (!subjects.some((subject) => LEVEL_SUBJECTS[course.level].includes(subject))) continue;
    const first = firstTopic(course);
    const taster = first ? same(first, lesson.chapter_title) && number === "1.1" : number === "1.1" || number === "1";
    if (taster) return null;
    if (!course.modules) return course.id;
    const index = course.modules.findIndex((module) => module.topics.some((topic) => same(topic, lesson.chapter_title)));
    return `${course.id}:${Math.max(index, 0) + 1}`;
  }
  return null;
};

/** The courses a student's enrolments belong to, so the hub can show only what they signed up for. */
export const enrolledCourseIds = (modules: readonly string[]) => [...new Set(modules.map((id) => id.split(":")[0] ?? ""))].filter(Boolean);

/** Friendly greeting for the hour on the student's own clock. */
export const greetingForHour = (hour: number) => (hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening");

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
