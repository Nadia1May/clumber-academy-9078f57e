export type Confidence = "red" | "amber" | "green";

const KEY = "clumber-card-confidence";
const TIMES_KEY = "clumber-card-confidence-times";
export const CARD_CONFIDENCE_EVENT = "clumber-card-confidence";

export const readCardConfidence = (): Record<string, Confidence> => {
  if (typeof window === "undefined") return {};
  try {
    const value = JSON.parse(window.localStorage.getItem(KEY) ?? "{}");
    return value && typeof value === "object" ? (value as Record<string, Confidence>) : {};
  } catch {
    return {};
  }
};

export const readCardRatingTimes = (): Record<string, number> => {
  if (typeof window === "undefined") return {};
  try {
    const value: unknown = JSON.parse(window.localStorage.getItem(TIMES_KEY) ?? "{}");
    if (!value || typeof value !== "object" || Array.isArray(value)) return {};
    return Object.fromEntries(Object.entries(value).filter((entry): entry is [string, number] =>
      typeof entry[1] === "number" && Number.isFinite(entry[1])));
  } catch { return {}; }
};

/** Repeating a rating records a fresh recall attempt instead of clearing the rating. */
export const setCardConfidence = (id: string, rating: Confidence) => {
  if (typeof window === "undefined") return;
  const all = readCardConfidence();
  all[id] = rating;
  const times = readCardRatingTimes();
  times[id] = Date.now();
  window.localStorage.setItem(KEY, JSON.stringify(all));
  window.localStorage.setItem(TIMES_KEY, JSON.stringify(times));
  window.dispatchEvent(new CustomEvent(CARD_CONFIDENCE_EVENT));
};
