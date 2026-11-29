const STORAGE_KEY = "clumber-recent-lessons";
export const RESUME_EVENT = "clumber-recent-lessons";
const MAX_RECENT = 20;

/** Moves a lesson to the front of the recently opened list, newest first, without duplicates. */
export const withRecentLesson = (recent: string[], id: string): string[] =>
  [id, ...recent.filter((item) => item !== id)].slice(0, MAX_RECENT);

/**
 * Finds the most recently opened lesson that belongs to the given ordered course sequence,
 * with the lessons just before and after it. Returns null when nothing in the course was opened yet.
 */
export const resumeTrail = <T extends { id: string }>(sequence: T[], recent: string[]) => {
  for (const id of recent) {
    const index = sequence.findIndex((item) => item.id === id);
    const current = sequence[index];
    if (!current) continue;
    return { previous: sequence[index - 1] ?? null, current, next: sequence[index + 1] ?? null };
  }
  return null;
};

export const readRecentLessons = (): string[] => {
  if (typeof window === "undefined") return [];
  try {
    const value = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "[]");
    return Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : [];
  } catch {
    return [];
  }
};

export const rememberLesson = (id: string) => {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(withRecentLesson(readRecentLessons(), id)));
    window.dispatchEvent(new CustomEvent(RESUME_EVENT));
  } catch {
    // Storage can be unavailable in private browsing; the resume box simply stays hidden.
  }
};
