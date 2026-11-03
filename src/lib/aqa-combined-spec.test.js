import { expect, test } from "bun:test";
import { AQA_COMBINED_SPEC } from "./aqa-combined-spec";

const points = AQA_COMBINED_SPEC.flatMap((s) => s.sections.flatMap((sec) => sec.points));

test("every AQA Combined point links to at least one lesson", () => {
  expect(points.filter((p) => p.lessons.length === 0).map((p) => p.code)).toEqual([]);
});
test("AQA points keep AQA's own wording", () => {
  expect(points.find((p) => p.code === "4.1.1.5")?.text).toBe("Microscopy");
  expect(points.find((p) => p.code === "6.7.2.3")?.higher).toBe(true);
});
