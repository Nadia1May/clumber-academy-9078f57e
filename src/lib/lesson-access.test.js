import { describe, expect, it } from "bun:test";
import { FREE_SAMPLE_LESSON_ID, enrolledCourseIds, greetingForHour, guidedTimeLabel, lessonEnrolment, lessonUnlocked } from "./lesson-access";

const igcse = (chapter_title, lesson_number) => ({ subject: "iGCSE Human Biology", subjects: ["iGCSE Human Biology"], chapter_title, lesson_number });

describe("lesson access", () => {
  it("keeps lesson 1.1 of the course free", () => {
    expect(lessonEnrolment(igcse("Cells and tissues", "1.1"))).toBeNull();
  });
  it("locks lesson 1.2 onwards behind the module", () => {
    expect(lessonEnrolment(igcse("Cells and tissues", "1.2"))).toBe("igcse-human-biology:1");
    expect(lessonEnrolment(igcse("Biological molecules", "1.1"))).toBe("igcse-human-biology:1");
    expect(lessonEnrolment(igcse("Respiration", "1.1"))).toBe("igcse-human-biology:3");
  });
  it("maps lessons to all six paid modules", () => {
    const topics = ["Cells and tissues", "Movement across membranes", "Nutrition and digestion", "Gas exchange", "Homeostasis and the kidneys", "Microorganisms and disease"];
    topics.forEach((topic, index) => {
      const module = `igcse-human-biology:${index + 1}`;
      expect(lessonEnrolment(igcse(topic, "1.2"))).toBe(module);
      expect(lessonUnlocked(igcse(topic, "1.2"), [module])).toBe(true);
      expect(lessonUnlocked(igcse(topic, "1.2"), [])).toBe(false);
    });
  });
  it("opens exactly two topics for a Module 1 enrolment", () => {
    for (const topic of ["Cells and tissues", "Biological molecules"]) expect(lessonUnlocked(igcse(topic, "1.2"), ["igcse-human-biology:1"])).toBe(true);
    for (const topic of ["Movement across membranes", "Bones and muscles"]) expect(lessonUnlocked(igcse(topic, "1.2"), ["igcse-human-biology:1"])).toBe(false);
  });
  it("opens a locked lesson only for a student enrolled on its module", () => {
    expect(lessonUnlocked(igcse("Cells and tissues", "1.2"), [])).toBe(false);
    expect(lessonUnlocked(igcse("Cells and tissues", "1.2"), ["igcse-human-biology:2"])).toBe(false);
    expect(lessonUnlocked(igcse("Cells and tissues", "1.2"), ["igcse-human-biology:1"])).toBe(true);
  });
  it("keeps the sample lesson free even though it is not lesson 1.1", () => {
    const animalCells = { subject: "KS3 Science", subjects: ["KS3 Science"], chapter_title: "Cells & Organisation", lesson_number: "2.1" };
    expect(lessonUnlocked(animalCells, [])).toBe(false);
    expect(lessonUnlocked({ ...animalCells, id: FREE_SAMPLE_LESSON_ID }, [])).toBe(true);
  });
  it("locks every course except its first lesson", () => {
    const ks3 = (chapter_title, lesson_number) => ({ subject: "KS3 Science", subjects: ["KS3 Science"], chapter_title, lesson_number });
    expect(lessonEnrolment(ks3("Cells & Organisation", "1.1"))).toBeNull();
    expect(lessonEnrolment(ks3("Cells & Organisation", "1.2"))).toBe("ks3-science");
    expect(lessonEnrolment(ks3("Ecosystems: Relationships & Feeding", "1.1"))).toBe("ks3-science");
    expect(lessonEnrolment({ subject: "GCSE Biology", subjects: ["GCSE Biology"], chapter_title: "Cell Level Systems", lesson_number: "1.2" })).toBe("aqa-triple-science");
  });
  it("does not open another course for a student", () => {
    expect(lessonUnlocked({ subject: "KS3 Science", subjects: ["KS3 Science"], chapter_title: "Cells & Organisation", lesson_number: "1.2" }, ["igcse-human-biology:1"])).toBe(false);
    expect(enrolledCourseIds(["igcse-human-biology:1", "igcse-human-biology:2"])).toEqual(["igcse-human-biology"]);
  });
  it("greets by time of day", () => {
    expect([greetingForHour(8), greetingForHour(14), greetingForHour(20)]).toEqual(["Good morning", "Good afternoon", "Good evening"]);
  });
  it("adds up guided learning time from lesson lengths", () => {
    expect(guidedTimeLabel(270)).toBe("about 4 hours 30 minutes");
    expect(guidedTimeLabel(26)).toBe("about 26 minutes");
    expect(guidedTimeLabel(0)).toBe("none yet");
  });
});
