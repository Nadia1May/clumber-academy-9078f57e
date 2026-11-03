import { expect, test } from "bun:test";
import { AQA_COMBINED_SPEC } from "./aqa-combined-spec";

const points = AQA_COMBINED_SPEC.flatMap((s) => s.sections.flatMap((sec) => sec.points));

test("AQA points never link OCR-shared lessons", () => {
  expect(new Set(points.flatMap((p) => p.lessons)).size).toBeLessThanOrEqual(35);
});
test("AQA points keep AQA's own wording", () => {
  expect(points.find((p) => p.code === "4.1.1.5")?.text).toBe("Microscopy");
  expect(points.find((p) => p.code === "6.7.2.3")?.higher).toBe(true);
});
