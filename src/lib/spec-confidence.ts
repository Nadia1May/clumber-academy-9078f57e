export type SpecRating = "notyet" | "almost" | "gotit";

export const SPEC_RATINGS: { value: SpecRating; label: string }[] = [
  { value: "notyet", label: "Not there yet" },
  { value: "almost", label: "Almost there" },
  { value: "gotit", label: "Got it" },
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

export const setSpecRating = (code: string, rating: SpecRating | null) => {
  const all = readSpecRatings();
  if (rating) all[code] = rating;
  else delete all[code];
  window.localStorage.setItem(KEY, JSON.stringify(all));
  window.dispatchEvent(new CustomEvent(SPEC_EVENT));
};

export const clearSpecRatings = () => {
  window.localStorage.removeItem(KEY);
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
