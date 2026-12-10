/** Every course shown on /courses. Only Pearson courses are sold; "waiting" courses collect emails and nothing else. */
export const COURSE_CATALOGUE = [
  { id: "igcse-human-biology", title: "iGCSE Human Biology", code: "4HB1", status: "open", summary: "The human body, health and disease in six calm modules. Written exams only." },
  { id: "igcse-biology", title: "iGCSE Biology", code: "4BI1", status: "waiting", summary: "The full biology iGCSE, from cells to ecosystems. Written exams only." },
  { id: "igcse-double-award", title: "iGCSE Science Double Award", code: "4SD0", status: "waiting", summary: "Biology, chemistry and physics together, worth two iGCSEs." },
  { id: "igcse-single-award", title: "iGCSE Science Single Award", code: "4SS0", status: "waiting", summary: "Biology, chemistry and physics in one compact iGCSE." },
] as const;

/** The general news list: new courses, blog posts and changes only. */
export const UPDATES_LIST = "updates";
export const REVISION_LIST = "revision-labs";

/** The name Nadia sees for a list someone joined, or undefined when the list does not exist. */
export function listLabel(list: string): string | undefined {
  if (list === UPDATES_LIST) return "Mailing list: new courses, blog posts and changes";
  if (list === REVISION_LIST) return "Waiting list: Free Revision & Labs";
  const course = COURSE_CATALOGUE.find((entry) => entry.id === list && entry.status === "waiting");
  return course ? `Waiting list: Pearson Edexcel ${course.title} (${course.code})` : undefined;
}

/** A waitlist submission can optionally join the general updates list too, never twice. */
export function signupLists(list: string, alsoUpdates = false): string[] {
  if (!listLabel(list)) return [];
  return alsoUpdates && list !== UPDATES_LIST ? [list, UPDATES_LIST] : [list];
}
