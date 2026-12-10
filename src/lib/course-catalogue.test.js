import { expect, test } from "bun:test";
import { COURSE_CATALOGUE, listLabel } from "./course-catalogue";

test("only iGCSE Human Biology is open for enrolment, the other courses are waiting lists", () => {
  expect(COURSE_CATALOGUE.filter((course) => course.status === "open").map((course) => course.id)).toEqual(["igcse-human-biology"]);
  expect(COURSE_CATALOGUE.filter((course) => course.status === "waiting").map((course) => course.id)).toEqual(["igcse-biology", "igcse-double-award", "igcse-single-award"]);
});

test("a waiting list exists only for a coming-soon course or the mailing list", () => {
  expect(listLabel("igcse-biology")).toContain("iGCSE Biology");
  expect(listLabel("updates")).toContain("Mailing list");
  expect(listLabel("igcse-human-biology")).toBeUndefined();
  expect(listLabel("anything-else")).toBeUndefined();
});
