import { describe, expect, it } from "bun:test";
import { COURSES, courseById, profileForCourse } from "./courses";

describe("courses", () => {
  it("offers the three launch courses", () =>
    expect(COURSES.map((c) => c.title)).toEqual(["KS3 Science", "AQA Triple Science", "Pearson Edexcel iGCSE Human Biology"]));
  it("splits iGCSE Human Biology into three modules", () =>
    expect(courseById("igcse-human-biology").modules).toHaveLength(3));
  it("remembers the course, board and time preference when a course is chosen", () =>
    expect(profileForCourse(courseById("aqa-triple-science"), { level: "KS3 Science", year: "Year 7", board: "All Boards", extraTime: "25" }))
      .toEqual({ level: "GCSE Science", board: "AQA", course: "aqa-triple-science", year: "", extraTime: "25" }));
});
