import { describe, expect, it } from "bun:test";
import { newBlock, parseBlocks, cloneBlock, timedTasks, worksheetSchema } from "./worksheet-types";

describe("Level 3 activities", () => {
  for (const kind of ["ripple", "mystery", "evaluaterank", "examiner"]) {
    it(`${kind} survives draft saving and cloning without changing its activity kind`, () => {
      const block = newBlock(kind);
      const draft = worksheetSchema.parse({ title: "Test lesson", blocks: [block] });
      expect(draft.published).toBe(false);
      expect(parseBlocks(JSON.parse(JSON.stringify(draft.blocks)))).toEqual([block]);
      const cloned = cloneBlock(block);
      expect(cloned.kind).toBe(kind);
      expect(cloned.id).not.toBe(block.id);
    });
    it(`${kind} has no countdown by default but supports an allocated activity time`, () => {
      expect(timedTasks([newBlock(kind)])).toEqual([]);
      expect(timedTasks([{ ...newBlock(kind), minutes: 4 }])[0]?.minutes).toBe(4);
    });
  }
  it("retains examiner evidence and author-marked achieved points", () => {
    const block = { ...newBlock("examiner"), criteria: [{ text: "Names oxygen", achieved: true, explanation: "Oxygen is named." }, { text: "Names carbon dioxide", achieved: false, explanation: "Missing." }] };
    expect(parseBlocks([block])[0]?.criteria).toEqual(block.criteria);
  });
});