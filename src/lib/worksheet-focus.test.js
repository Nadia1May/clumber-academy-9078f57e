import { expect, test } from "bun:test";
import { keepReferenceVisible } from "./worksheet-focus";
import { scavengerBlock } from "./worksheet-types";

const blocks = [{ kind: "concept" }, { kind: "annotator" }, { kind: "annotator" }, { kind: "scavenger" }, { kind: "mcq" }];

test("reading and both earlier labelling activities stay visible during the scavenger hunt", () => {
  expect([0, 1, 2, 3, 4].map((index) => keepReferenceVisible(blocks, index, 3))).toEqual([true, true, true, true, false]);
});

test("reading stays available during other tasks without exempting unrelated activities", () => {
  expect(keepReferenceVisible(blocks, 0, 4)).toBe(true);
  expect(keepReferenceVisible(blocks, 1, 4)).toBe(false);
});

test("old scavenger questions remain readable without an invented answer", () => {
  const parsed = scavengerBlock.parse({ kind: "scavenger", id: "old", items: [{ text: "What is DNA?", hint: "Look at the reading." }] });
  expect(parsed.items[0]?.text).toBe("What is DNA?");
  expect(parsed.items[0]?.answer).toBeUndefined();
});

test("teacher-written model answers survive validation", () => {
  const parsed = scavengerBlock.parse({ kind: "scavenger", id: "new", items: [{ text: "Which bases pair with adenine?", answer: "Thymine." }] });
  expect(parsed.items[0]?.answer).toBe("Thymine.");
});