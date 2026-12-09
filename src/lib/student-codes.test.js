import { describe, expect, it } from "bun:test";
import { buildStudentCode, mergeProgress, normaliseStudentCode } from "./student-codes";

describe("student codes", () => {
  it("builds a readable word-word-number code", () => {
    expect(buildStudentCode([0, 6, 0, 0])).toBe("FOX-MAPLE-1000");
    expect(buildStudentCode([255, 255, 255, 255])).toMatch(/^[A-Z]+-[A-Z]+-\d{4}$/);
  });
  it("accepts a code typed in lower case with spaces", () => {
    expect(normaliseStudentCode("  fox maple 4821 ")).toBe("FOX-MAPLE-4821");
  });
  it("keeps a completed lesson from either the device or the account", () => {
    expect(mergeProgress({ a: "completed", b: "viewed" }, { a: "viewed", b: "completed", c: "viewed" }))
      .toEqual({ a: "completed", b: "completed", c: "viewed" });
  });
});
