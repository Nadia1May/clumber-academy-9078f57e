export type Confidence = "red" | "amber" | "green";

const KEY = "clumber-card-confidence";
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

/** Setting the same rating again clears it, so a student can always undo. */
export const setCardConfidence = (id: string, rating: Confidence) => {
  if (typeof window === "undefined") return;
  const all = readCardConfidence();
  if (all[id] === rating) delete all[id];
  else all[id] = rating;
  window.localStorage.setItem(KEY, JSON.stringify(all));
  window.dispatchEvent(new CustomEvent(CARD_CONFIDENCE_EVENT));
};
