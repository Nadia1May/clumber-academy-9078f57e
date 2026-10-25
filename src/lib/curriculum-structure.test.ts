import { expect, test } from "bun:test";
import { curriculumChapters, lessonSections } from "./curriculum-structure";
import { worksheetSchema, type Worksheet } from "./worksheet-types";
import type { CurriculumTopic } from "./worksheets.functions";

const lesson = (id: string, title: string, number: string, sub_topic = ""): Worksheet => ({
  ...worksheetSchema.parse({ title: id, chapter_title: title, lesson_number: number, sub_topic, subjects: ["GCSE Physics"], exam_boards: ["Edexcel"] }), id,
});
const topic = (title: string, topic_order: number, exam_board = "Edexcel"): CurriculumTopic => ({ id: title + exam_board, title, topic_order, subject: "GCSE Physics", year_group: "", exam_board, higher_only: false, triple_only: false });

test("topics use Nadia's saved order, not alphabetical or lesson-number order", () => {
  expect(curriculumChapters([lesson("a", "Atoms", "1"), lesson("m", "Motion", "8")], [topic("Motion", 0), topic("Atoms", 1)]).map((c) => c.title)).toEqual(["Motion", "Atoms"]);
});
test("the same topic title on different boards stays independent", () => {
  const aqa = { ...lesson("b", "Motion", "2"), exam_boards: ["AQA"] };
  const chapters = curriculumChapters([lesson("a", "Motion", "1"), aqa], [topic("Motion", 0), topic("Motion", 4, "AQA")], "AQA");
  expect(chapters.map((c) => c.lessons.map((l) => l.id))).toEqual([["b"]]);
  expect(chapters[0]?.topic?.topic_order).toBe(4);
});
test("KS3 identical topic titles stay in their own years", () => {
  const a = { ...lesson("a", "Cells", "1"), subjects: ["KS3 Science"], year_group: "Year 7" };
  const b = { ...a, id: "b", year_group: "Year 8" };
  expect(curriculumChapters([b, a], []).map((c) => c.year)).toEqual(["Year 7", "Year 8"]);
});
test("optional sub-topics group by first lesson and preserve unsectioned lessons", () => {
  expect(lessonSections([lesson("a", "Motion", "3", "Acceleration"), lesson("b", "Motion", "1", "Speed"), lesson("c", "Motion", "2")]).map((s) => s.title)).toEqual(["Speed", "", "Acceleration"]);
  expect(worksheetSchema.parse({ title: "Legacy lesson" }).sub_topic).toBe("");
});