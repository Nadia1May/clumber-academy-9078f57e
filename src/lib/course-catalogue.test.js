import { expect, test } from "bun:test";
import { COURSE_CATALOGUE, listLabel, REVISION_LIST, signupLists, UPDATES_LIST } from "./course-catalogue";

test("only iGCSE Human Biology is open for enrolment, the other courses are waiting lists", () => {
  expect(COURSE_CATALOGUE.filter((course) => course.status === "open").map((course) => course.id)).toEqual(["igcse-human-biology"]);
  expect(COURSE_CATALOGUE.filter((course) => course.status === "waiting").map((course) => course.id)).toEqual(["igcse-biology", "igcse-double-award", "igcse-single-award"]);
});

test("a waiting list exists only for a coming-soon course, Revision & Labs or the mailing list", () => {
  expect(listLabel("igcse-biology")).toContain("iGCSE Biology");
  expect(listLabel(REVISION_LIST)).toContain("Revision & Labs");
  expect(listLabel(UPDATES_LIST)).toContain("Mailing list");
  expect(listLabel("igcse-human-biology")).toBeUndefined();
  expect(listLabel("anything-else")).toBeUndefined();
});

test("the optional updates tick adds general news without duplicating the mailing list", () => {
  expect(signupLists(REVISION_LIST, false)).toEqual([REVISION_LIST]);
  expect(signupLists(REVISION_LIST, true)).toEqual([REVISION_LIST, UPDATES_LIST]);
  expect(signupLists(UPDATES_LIST, true)).toEqual([UPDATES_LIST]);
  expect(signupLists("anything-else", true)).toEqual([]);
});
