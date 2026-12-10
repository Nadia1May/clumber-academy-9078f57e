import { describe, expect, it } from "bun:test";
import { COURSES, chapterInSection, courseById, profileForCourse } from "./courses";

describe("courses", () => {
  it("keeps Year 7 Biology separate from other years and sciences", () => {
    const section = { courseId: "ks3-science", year: "Year 7", title: "Biology", topics: ["Cells & Organisation", "Ecosystems: Relationships & Feeding"] };
    expect(chapterInSection({ year: "Year 7", title: "Cells & Organisation" }, section)).toBe(true);
    expect(chapterInSection({ year: "Year 8", title: "Cells & Organisation" }, section)).toBe(false);
    expect(chapterInSection({ year: "Year 7", title: "Sound Waves" }, section)).toBe(false);
  });
  it("shows only the selected Human Biology module's topics", () => {
    const section = { courseId: "igcse-human-biology", year: "", title: "The Machinery of Life", topics: ["Cells and tissues", "Biological molecules", "Movement across membranes", "Bones and muscles"] };
    expect(chapterInSection({ year: "", title: "Cells and tissues" }, section)).toBe(true);
    expect(chapterInSection({ year: "", title: "Gas exchange" }, section)).toBe(false);
  });
  it("offers the three launch courses", () =>
    expect(COURSES.map((c) => c.title)).toEqual(["KS3 Science", "AQA Triple Science", "Pearson Edexcel iGCSE Human Biology"]));
  it("splits iGCSE Human Biology into six modules of two topics without losing or duplicating topics", () => {
    const modules = courseById("igcse-human-biology").modules;
    expect(modules).toHaveLength(6);
    expect(modules.every((module) => module.topics.length === 2)).toBe(true);
    expect(modules.flatMap((module) => module.topics).sort()).toEqual([
      "Cells and tissues", "Biological molecules", "Movement across membranes", "Bones and muscles",
      "Nervous and hormonal coordination", "Nutrition and digestion", "Respiration", "Gas exchange",
      "Internal transport", "Homeostasis and the kidneys", "Reproduction and genetics", "Microorganisms and disease",
    ].sort());
  });
  it("remembers the course, board and time preference when a course is chosen", () =>
    expect(profileForCourse(courseById("aqa-triple-science"), { level: "KS3 Science", year: "Year 7", board: "All Boards", extraTime: "25" }))
      .toEqual({ level: "GCSE Science", board: "AQA", course: "aqa-triple-science", year: "", extraTime: "25" }));
});
