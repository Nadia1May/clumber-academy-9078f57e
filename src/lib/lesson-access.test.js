import { describe, expect, it } from "bun:test";
import { guidedTimeLabel, lessonEnrolment, lessonUnlocked } from "./lesson-access";

const igcse = (chapter_title, lesson_number) => ({ subject: "iGCSE Human Biology", subjects: ["iGCSE Human Biology"], chapter_title, lesson_number });

describe("lesson access", () => {
  it("keeps lesson 1.1 of the course free", () => {
    expect(lessonEnrolment(igcse("Cells and tissues", "1.1"))).toBeNull();
  });
  it("locks lesson 1.2 onwards behind the module", () => {
    expect(lessonEnrolment(igcse("Cells and tissues", "1.2"))).toBe("igcse-human-biology:1");
    expect(lessonEnrolment(igcse("Biological molecules", "1.1"))).toBe("igcse-human-biology:1");
    expect(lessonEnrolment(igcse("Respiration", "1.1"))).toBe("igcse-human-biology:2");
  });
  it("opens a locked lesson only for a student enrolled on its module", () => {
    expect(lessonUnlocked(igcse("Cells and tissues", "1.2"), [])).toBe(false);
    expect(lessonUnlocked(igcse("Cells and tissues", "1.2"), ["igcse-human-biology:2"])).toBe(false);
    expect(lessonUnlocked(igcse("Cells and tissues", "1.2"), ["igcse-human-biology:1"])).toBe(true);
  });
  it("leaves other courses open", () => {
    expect(lessonEnrolment({ subject: "KS3 Science", subjects: ["KS3 Science"], chapter_title: "Cells & Organisation", lesson_number: "1.2" })).toBeNull();
  });
  it("adds up guided learning time from lesson lengths", () => {
    expect(guidedTimeLabel(270)).toBe("about 4 hours 30 minutes");
    expect(guidedTimeLabel(26)).toBe("about 26 minutes");
    expect(guidedTimeLabel(0)).toBe("none yet");
  });
});
