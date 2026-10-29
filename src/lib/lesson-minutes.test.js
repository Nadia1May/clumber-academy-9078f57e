import { describe, expect, it } from "bun:test";
import { lessonMinutes, newBlock, storedLessonMinutes } from "./worksheet-types";

describe("lessonMinutes", () => {
  it("adds up every task time, matching the timer bar", () => {
    const blocks = [newBlock("scavenger"), newBlock("breather"), { ...newBlock("oddoneout"), minutes: 2 }, { ...newBlock("errormath"), minutes: 4 }, newBlock("exam"), newBlock("linkedcards")];
    // 8 + 0.5 + 2 + 4 + 5 + 3 = 22.5, rounded
    expect(lessonMinutes(blocks)).toBe(23);
  });
  it("ignores untimed blocks", () => {
    expect(lessonMinutes([newBlock("concept")])).toBe(0);
  });
});

describe("storedLessonMinutes", () => {
  it("saves an empty or untimed draft as 1 minute so it is accepted", () => {
    expect(storedLessonMinutes([])).toBe(1);
    expect(storedLessonMinutes([newBlock("concept")])).toBe(1);
  });
  it("keeps the real total for normal lessons", () => {
    expect(storedLessonMinutes([{ ...newBlock("oddoneout"), minutes: 18 }])).toBe(18);
  });
  it("caps very long lessons at 240 minutes", () => {
    expect(storedLessonMinutes([{ ...newBlock("oddoneout"), minutes: 300 }])).toBe(240);
  });
});
