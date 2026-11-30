export type SpecRating = "notyet" | "almost" | "gotit";

export const SPEC_RATINGS: { value: SpecRating; label: string }[] = [
  { value: "notyet", label: "Not quite yet" },
  { value: "almost", label: "Almost there" },
  { value: "gotit", label: "Smashed it" },
];

/** Which lesson packs teach each OCR spec point. Unpublished lessons are hidden automatically. */
export const SPEC_LESSONS: Record<string, string[]> = {
  "B1.1a": [
    "8f0f7075-e119-4e64-9548-0150a6618590",
    "7febe536-ca42-48b8-8ee2-4fe3c76806a9",
    "c411956a-6458-45dc-badb-9b814e36bb4e",
  ],
};

export const specCodesForLesson = (lessonId: string) =>
  Object.entries(SPEC_LESSONS).filter(([, ids]) => ids.includes(lessonId)).map(([code]) => code);

const KEY = "clumber-spec-confidence";
const TIMES_KEY = "clumber-spec-confidence-times";
const ORIGIN_KEY = "clumber-spec-origin";
export const SPEC_EVENT = "clumber-spec-confidence";

export const readSpecRatings = (): Record<string, SpecRating> => {
  if (typeof window === "undefined") return {};
  try {
    const v = JSON.parse(window.localStorage.getItem(KEY) ?? "{}");
    return v && typeof v === "object" ? v : {};
  } catch {
    return {};
  }
};

/** When each rating was last chosen, so the oldest one can be brought back first. */
export const readSpecRatingTimes = (): Record<string, number> => {
  if (typeof window === "undefined") return {};
  try {
    const v = JSON.parse(window.localStorage.getItem(TIMES_KEY) ?? "{}");
    return v && typeof v === "object" ? v : {};
  } catch {
    return {};
  }
};

/** Rated codes grouped by rating, least recently rated first. Ratings saved before times were kept count as oldest. */
export const oldestFirst = (ratings: Record<string, SpecRating>, times: Record<string, number>, codes: string[]) => {
  const groups: Record<SpecRating, string[]> = { notyet: [], almost: [], gotit: [] };
  for (const code of codes) {
    const rating = ratings[code];
    if (rating) groups[rating].push(code);
  }
  for (const list of Object.values(groups)) list.sort((a, b) => (times[a] ?? 0) - (times[b] ?? 0));
  return groups;
};

export const setSpecRating = (code: string, rating: SpecRating | null) => {
  const all = readSpecRatings();
  const times = readSpecRatingTimes();
  if (rating) { all[code] = rating; times[code] = Date.now(); }
  else { delete all[code]; delete times[code]; }
  window.localStorage.setItem(KEY, JSON.stringify(all));
  window.localStorage.setItem(TIMES_KEY, JSON.stringify(times));
  window.dispatchEvent(new CustomEvent(SPEC_EVENT));
};

export const clearSpecRatings = () => {
  window.localStorage.removeItem(KEY);
  window.localStorage.removeItem(TIMES_KEY);
  window.dispatchEvent(new CustomEvent(SPEC_EVENT));
};

/** Remembers that a student opened a lesson from the tracker, so the lesson can ask them to re-check. */
export type SpecOrigin = { code: string; lessonId: string; rating: SpecRating | null };

export const rememberSpecOrigin = (origin: SpecOrigin) =>
  window.sessionStorage.setItem(ORIGIN_KEY, JSON.stringify(origin));

export const readSpecOrigin = (lessonId: string): SpecOrigin | null => {
  if (typeof window === "undefined") return null;
  try {
    const v = JSON.parse(window.sessionStorage.getItem(ORIGIN_KEY) ?? "null") as SpecOrigin | null;
    return v && v.lessonId === lessonId ? v : null;
  } catch {
    return null;
  }
};

export const ratingLabel = (r: SpecRating | null | undefined) =>
  SPEC_RATINGS.find((x) => x.value === r)?.label ?? "unsure";
