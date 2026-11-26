import { expect, test } from "bun:test";
import { parseLessonJson, withLinkedCards } from "./lesson-import";

const lesson = {
  title: "Mass and Weight",
  description: "Define mass.\nCalculate weight.",
  cards: [{ term: "Mass", definition: "The amount of matter.", hint: "Think of stuff." }],
  blocks: [
    { kind: "concept", id: "read-1", title: "Reading", minutes: 6, text: "Mass is matter." },
    { kind: "exam", id: "exam-1", minutes: 4, questions: [{ text: "State the unit of mass.", marks: 1 }] },
  ],
};

test("a pasted lesson keeps its activities, objectives and card hints", () => {
  const result = parseLessonJson("```json\n" + JSON.stringify(lesson) + "\n```");
  expect(result.ok).toBe(true);
  expect(result.lesson.blocks.map((block) => block.kind)).toEqual(["concept", "exam"]);
  expect(result.lesson.description).toBe("Define mass.\nCalculate weight.");
  expect(result.lesson.cards).toEqual([{ front: "Mass", back: "The amount of matter.", hint: "Think of stuff." }]);
  expect(result.lesson.blocks[0].id).not.toBe("read-1");
});

test("revision cards sit just before the exam questions", () => {
  const { lesson: parsed } = parseLessonJson(JSON.stringify(lesson));
  const blocks = withLinkedCards(parsed.blocks, ["card-a"]);
  expect(blocks.map((block) => block.kind)).toEqual(["concept", "linkedcards", "exam"]);
  expect(blocks[1].card_ids).toEqual(["card-a"]);
});

test("an activity type the site does not have is refused with its position", () => {
  const result = parseLessonJson(JSON.stringify({ blocks: [lesson.blocks[0], { kind: "crossword", id: "x" }] }));
  expect(result.ok).toBe(false);
  expect(result.error).toContain("Activity 2 (crossword)");
});
