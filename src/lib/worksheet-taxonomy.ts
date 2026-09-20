export const SUBJECTS = [
  "KS3 Science",
  "GCSE Biology",
  "GCSE Chemistry",
  "GCSE Physics",
  "A-Level Biology",
] as const;

export const EXAM_BOARDS = ["All Boards", "AQA Trilogy", "AQA Synergy", "Edexcel", "OCR"] as const;

export const SCIENCE_TYPES = ["Combined science", "Triple science"] as const;

export const TIERS = ["KS3", "GCSE Foundation", "GCSE Higher"] as const;

export const HUB_SUBJECT_TABS = [
  "All",
  "GCSE Biology",
  "GCSE Chemistry",
  "GCSE Physics",
  "KS3 Science",
] as const;

export const slugify = (value: string) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
