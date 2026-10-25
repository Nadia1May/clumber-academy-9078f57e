import { compareLessons, EXAM_BOARDS, GENERAL_TOPIC_BOARD, isKs3Subject, KS3_YEARS, SUBJECTS } from "./worksheet-taxonomy";
import type { Worksheet } from "./worksheet-types";
import type { CurriculumTopic } from "./worksheets.functions";

export type CurriculumChapter = {
  key: string; subject: string; board: string; year: string; title: string;
  lessons: Worksheet[]; topic: CurriculumTopic | undefined;
};

const rank = (value: string, options: readonly string[]) => {
  const index = options.indexOf(value);
  return index < 0 ? options.length : index;
};

/** Board, subject and year form independent curricula, each with its saved topic order. */
export function curriculumChapters(lessons: Worksheet[], topics: CurriculumTopic[], board = "All Boards") {
  const groups = new Map<string, CurriculumChapter>();
  for (const lesson of lessons) {
    for (const subject of lesson.subjects.length ? lesson.subjects : [lesson.subject]) {
      const year = isKs3Subject(subject) ? lesson.year_group : "";
      const boards = lesson.exam_boards.length && !lesson.exam_boards.includes("All Boards")
        ? lesson.exam_boards : [GENERAL_TOPIC_BOARD];
      for (const lessonBoard of boards) {
        if (board !== "All Boards" && board !== "All" && lessonBoard !== board && lessonBoard !== GENERAL_TOPIC_BOARD) continue;
        const title = lesson.chapter_title.trim() || "General";
        const key = JSON.stringify([subject, year, lessonBoard, title]);
        let group = groups.get(key);
        if (!group) {
          const matches = topics.filter((topic) => topic.subject === subject && topic.title === title &&
            (!isKs3Subject(subject) || topic.year_group === year));
          group = { key, subject, year, board: lessonBoard, title, lessons: [],
            topic: matches.find((topic) => topic.exam_board === lessonBoard) ?? matches.find((topic) => topic.exam_board === GENERAL_TOPIC_BOARD) };
          groups.set(key, group);
        }
        group.lessons.push(lesson);
      }
    }
  }
  return [...groups.values()].map((group) => ({ ...group, lessons: [...group.lessons].sort(compareLessons) }))
    .sort((a, b) => rank(a.subject, SUBJECTS) - rank(b.subject, SUBJECTS) ||
      rank(a.year, KS3_YEARS) - rank(b.year, KS3_YEARS) ||
      rank(a.board, [GENERAL_TOPIC_BOARD, ...EXAM_BOARDS]) - rank(b.board, [GENERAL_TOPIC_BOARD, ...EXAM_BOARDS]) ||
      (a.topic?.topic_order ?? Number.MAX_SAFE_INTEGER) - (b.topic?.topic_order ?? Number.MAX_SAFE_INTEGER));
}

/** Optional sub-topics are dividers, ordered by their first lesson, never alphabetically. */
export function lessonSections(lessons: Worksheet[]) {
  const groups = new Map<string, Worksheet[]>();
  for (const lesson of [...lessons].sort(compareLessons)) {
    const title = lesson.sub_topic?.trim() || "";
    const group = groups.get(title);
    if (group) group.push(lesson);
    else groups.set(title, [lesson]);
  }
  return [...groups].map(([title, items]) => ({ title, lessons: items }));
}