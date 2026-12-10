import { describe, expect, it } from "bun:test";
import { focusCodes, orderRagRows } from "./revision-menu";

describe("revision menu focus", () => {
  it("picks at most three points, red before amber, and never a secure one", () => {
    expect(focusCodes({ notyet: ["r1", "r2"], almost: ["a1", "a2"], gotit: ["g1"] })).toEqual(["r1", "r2", "a1"]);
  });
  it("is empty until something is rated red or amber", () => {
    expect(focusCodes({ notyet: [], almost: [], gotit: ["g1"] })).toEqual([]);
  });
  it("prints lesson objectives from 1.1 upwards, not from 6.1 downwards", () => {
    const rows = orderRagRows([
      ["KS3-six#0", { text: "Tissues", label: "6.1 Tissues", lessonId: "six" }],
      ["KS3-one#0", { text: "Cells", label: "1.1 Cells", lessonId: "one" }],
    ], [
      { id: "six", lesson_number: "6.1", title: "Tissues" },
      { id: "one", lesson_number: "1.1", title: "Cells" },
    ]);
    expect(rows.map(([code]) => code)).toEqual(["KS3-one#0", "KS3-six#0"]);
  });
});
