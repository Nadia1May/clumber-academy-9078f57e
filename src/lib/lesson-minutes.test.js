import { describe, expect, it } from "bun:test";
import { lessonMinutes, newBlock, timedTasks, storedLessonMinutes } from "./worksheet-types";

describe("lessonMinutes", () => {
  it("adds up every task time, matching the timer bar", () => {
    const blocks = [newBlock("scavenger"), newBlock("breather"), { ...newBlock("oddoneout"), minutes: 2 }, { ...newBlock("errormath"), minutes: 4 }, newBlock("exam"), newBlock("linkedcards")];
    // 8 + 0.5 + 2 + 4 + 5 + 3 = 22.5, rounded
    expect(lessonMinutes(blocks)).toBe(23);
  });
  it("ignores untimed blocks", () => {
    expect(lessonMinutes([{ ...newBlock("concept"), minutes: 0 }])).toBe(0);
  });
  it("gives concept chunks 3 and step-by-step reveals 4 reading minutes", () => {
    expect(lessonMinutes([newBlock("concept"), newBlock("reveal")])).toBe(7);
  });
  it("never puts reading sections on the timer, and drops task numbers", () => {
    const tasks = timedTasks([
      { ...newBlock("concept"), title: "Microscopes" },
      newBlock("reveal"),
      { ...newBlock("oddoneout"), title: "Level 1: Spot the Odd One Out", minutes: 2 },
      { ...newBlock("scavenger"), title: "Task 2: Microscope scavenger hunt", minutes: 8 },
      { ...newBlock("truefalse"), minutes: 3 },
    ]);
    expect(tasks.map((task) => task.title)).toEqual([
      "Level 1: Spot the Odd One Out",
      "Microscope scavenger hunt",
      "True or false",
    ]);
  });
});

describe("storedLessonMinutes", () => {
  it("saves an empty or untimed draft as 1 minute so it is accepted", () => {
    expect(storedLessonMinutes([])).toBe(1);
    expect(storedLessonMinutes([{ ...newBlock("concept"), minutes: 0 }])).toBe(1);
  });
  it("keeps the real total for normal lessons", () => {
    expect(storedLessonMinutes([{ ...newBlock("oddoneout"), minutes: 18 }])).toBe(18);
  });
  it("caps very long lessons at 240 minutes", () => {
    expect(storedLessonMinutes([{ ...newBlock("oddoneout"), minutes: 300 }])).toBe(240);
  });
});
