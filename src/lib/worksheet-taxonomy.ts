export const SUBJECTS = [
  "KS3 Science",
  "GCSE Biology",
  "GCSE Chemistry",
  "GCSE Physics",
  "A-Level Biology",
  "iGCSE Human Biology",
] as const;

export const EXAM_BOARDS = ["All Boards", "AQA", "Edexcel", "OCR"] as const;

/** Boards a curriculum topic can belong to. "General / All Boards" topics show for every board. */
export const TOPIC_BOARDS = ["General / All Boards", "AQA", "Edexcel", "OCR"] as const;
export const GENERAL_TOPIC_BOARD = "General / All Boards";

export const SCIENCE_TYPES = ["Combined science", "Triple science"] as const;

export const TIERS = ["KS3", "GCSE Foundation", "GCSE Higher"] as const;

/** A lesson is Higher Tier only when tagged Higher but not Foundation. Untagged or both means core, for everyone. */
export const isHigherOnly = (tiers: string[]) => tiers.includes("GCSE Higher") && !tiers.includes("GCSE Foundation");

/** A lesson is Triple (Separate) Science only when tagged Triple but not Combined. Untagged or both means core. */
export const isTripleOnly = (scienceTypes: string[]) =>
  scienceTypes.includes("Triple science") && !scienceTypes.includes("Combined science");

/** True when a lesson sits in the calm core view, no Higher or Triple extension tags. */
export const isCoreLesson = (sheet: { tiers: string[]; science_types: string[] }) =>
  !isHigherOnly(sheet.tiers) && !isTripleOnly(sheet.science_types);

export const HUB_LEVELS = ["KS3 Science", "GCSE Science", "A-Level Biology", "iGCSE Human Biology"] as const;
export type HubLevel = (typeof HUB_LEVELS)[number];

export const KS3_YEARS = ["Year 7", "Year 8", "Year 9"] as const;
export const isKs3Subject = (subject: string) => subject === "KS3 Science";

export const LEVEL_SUBJECTS: Record<HubLevel, readonly string[]> = {
  "KS3 Science": ["KS3 Science"],
  "GCSE Science": ["GCSE Biology", "GCSE Chemistry", "GCSE Physics"],
  "A-Level Biology": ["A-Level Biology"],
  "iGCSE Human Biology": ["iGCSE Human Biology"],
};

export const GCSE_SCIENCE_FILTERS = ["All sciences", "Biology", "Chemistry", "Physics"] as const;

export const slugify = (value: string) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);

type LessonOrder = { lesson_number: string; lesson_order: number; title: string };

const numberParts = (value: string) =>
  value
    .split(/[^0-9]+/)
    .filter(Boolean)
    .map(Number);

/** Orders lessons by their dotted lesson number (1.2 before 1.10), then lesson order, then title. */
export const compareLessons = (a: LessonOrder, b: LessonOrder) => {
  const an = numberParts(a.lesson_number);
  const bn = numberParts(b.lesson_number);
  for (let i = 0; i < Math.max(an.length, bn.length); i += 1) {
    const diff = (an[i] ?? -1) - (bn[i] ?? -1);
    if (diff !== 0) return diff;
  }
  return a.lesson_order - b.lesson_order || a.title.localeCompare(b.title);
};

/** Guide years per stage (never mandatory). KS3 has no exam board. */
export const STAGE_YEARS: Record<HubLevel, readonly string[]> = {
  "KS3 Science": KS3_YEARS,
  "GCSE Science": ["Year 10", "Year 11"],
  "A-Level Biology": ["Year 12", "Year 13"],
  "iGCSE Human Biology": [],
};
export const stageHasBoard = (level: string) => level !== "KS3 Science";
