import { expect, test } from "bun:test";
import { learningObjectives, objectivesSummary } from "./worksheet-objectives";

test("one objective per line, in the order the teacher typed them", () => {
  expect(learningObjectives("Define scalar and vector quantities\nUse v = u + at\nRead a velocity-time graph")).toEqual([
    "Define scalar and vector quantities",
    "Use v = u + at",
    "Read a velocity-time graph",
  ]);
});

test("legacy single-paragraph descriptions read as one objective", () => {
  expect(learningObjectives("Learn how forces change motion.")).toEqual(["Learn how forces change motion."]);
});

test("bullet dashes and blank lines are tidied away", () => {
  expect(learningObjectives("- State units\n\n\n  • Name the instrument  ")).toEqual(["State units", "Name the instrument"]);
});

test("page descriptions join the objectives with semicolons", () => {
  expect(objectivesSummary("Define scalars\nUse v = u + at")).toBe("Define scalars; Use v = u + at");
});
