import { describe, expect, it } from "bun:test";
import { lessonMinutes, newBlock } from "./worksheet-types";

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
