import { describe, expect, it } from "bun:test";
import { resumeTrail, withRecentLesson } from "./resume-lesson";

const course = [{ id: "a" }, { id: "b" }, { id: "c" }];

describe("resume lesson", () => {
  it("stays hidden until a lesson in this course has been opened", () => {
    expect(resumeTrail(course, [])).toBeNull();
    expect(resumeTrail(course, ["other-course"])).toBeNull();
  });

  it("resumes the latest opened lesson in this course with its neighbours", () => {
    const recent = withRecentLesson(withRecentLesson(["a"], "other-course"), "b");
    expect(resumeTrail(course, recent)).toEqual({ previous: { id: "a" }, current: { id: "b" }, next: { id: "c" } });
    expect(resumeTrail(course, ["other-course", "a"])).toEqual({ previous: null, current: { id: "a" }, next: { id: "b" } });
    expect(resumeTrail(course, ["c"])?.next).toBeNull();
  });
});
