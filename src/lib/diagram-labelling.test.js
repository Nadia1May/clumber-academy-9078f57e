import { expect, test } from "bun:test";
import { labelFitsPin, labelledPinIndices, markLabels } from "./diagram-labelling";

const pins = [{ label: "Nucleus" }, { label: "Cell membrane" }, { label: "" }, { label: "Mitochondria" }, { label: " mitochondria " }];

test("only pins the teacher has named are offered for labelling", () => {
  expect(labelledPinIndices(pins)).toEqual([0, 1, 3, 4]);
});

test("a label on the wrong pin is sent back to try again, right ones stay", () => {
  expect(markLabels(pins, { 0: 0, 1: 3, 3: 1 })).toEqual({ correct: [0], retry: [1, 3] });
});

test("two pins sharing the same name accept either copy of the label", () => {
  expect(labelFitsPin(pins, 3, 4)).toBe(true);
  expect(markLabels(pins, { 3: 4, 4: 3 }).retry).toEqual([]);
});
