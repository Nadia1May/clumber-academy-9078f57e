export type LessonState = "viewed" | "completed";

const STORAGE_KEY = "clumber-worksheet-progress";

export const readWorksheetProgress = (): Record<string, LessonState> => {
  if (typeof window === "undefined") return {};
  try {
    const value = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "{}");
    return value && typeof value === "object" ? (value as Record<string, LessonState>) : {};
  } catch {
    return {};
  }
};

export const writeWorksheetState = (id: string, state: LessonState | null) => {
  if (typeof window === "undefined") return;
  const progress = readWorksheetProgress();
  if (state) progress[id] = state;
  else delete progress[id];
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  window.dispatchEvent(new CustomEvent("clumber-worksheet-progress"));
};

export const writeWorksheetProgress = (progress: Record<string, LessonState>) => {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  window.dispatchEvent(new CustomEvent("clumber-worksheet-progress"));
};
