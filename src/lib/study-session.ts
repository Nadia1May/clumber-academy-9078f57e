export type ManualChecklistItem = {
  id: string;
  subject: string;
  label: string;
  done: boolean;
  completedAt: number | null;
  estimatedPomodoros: number | null;
  completedPomodoros: number;
};

export type StudySession = {
  checkInsToday: boolean;
  nextCheckInAt: number | null;
  lessonTarget: number | null;
  timeTargetMinutes: number | null;
  sessionStartedAt: number | null;
  completedLessonIds: string[];
  completedItems: string[];
  targetReachedShown: boolean;
  timeAnchorShown: boolean;
  manualSubjects: string[];
  manualChecklist: ManualChecklistItem[];
  offlinePomodoros: number;
};

const STORAGE_KEY = "clumber-study-session";
export const STUDY_SESSION_EVENT = "clumber-study-session";

export const EMPTY_STUDY_SESSION: StudySession = {
  checkInsToday: false,
  nextCheckInAt: null,
  lessonTarget: null,
  timeTargetMinutes: null,
  sessionStartedAt: null,
  completedLessonIds: [],
  completedItems: [],
  targetReachedShown: false,
  timeAnchorShown: false,
  manualSubjects: [],
  manualChecklist: [],
  offlinePomodoros: 0,
};

export const readStudySession = (): StudySession => {
  if (typeof window === "undefined") return EMPTY_STUDY_SESSION;
  try {
    const raw = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "null");
    if (!raw || typeof raw !== "object") return EMPTY_STUDY_SESSION;
    const completedLessonIds = Array.isArray(raw.completedLessonIds)
      ? raw.completedLessonIds.filter((id: unknown): id is string => typeof id === "string")
      : [];
    const completedItems = Array.isArray(raw.completedItems)
      ? raw.completedItems.filter((id: unknown): id is string => typeof id === "string")
      : completedLessonIds;

    const manualChecklist: ManualChecklistItem[] = Array.isArray(raw.manualChecklist)
      ? raw.manualChecklist
          .filter((item: unknown): item is Record<string, unknown> => Boolean(item && typeof item === "object"))
          .map((item, idx) => ({
            id: typeof item.id === "string" ? item.id : `manual-${idx}`,
            subject: typeof item.subject === "string" && item.subject.trim() ? item.subject.trim() : "General",
            label: typeof item.label === "string" ? item.label : "",
            done: Boolean(item.done),
            completedAt: typeof item.completedAt === "number" ? item.completedAt : null,
            estimatedPomodoros:
              typeof item.estimatedPomodoros === "number" && item.estimatedPomodoros > 0
                ? item.estimatedPomodoros
                : null,
            completedPomodoros:
              typeof item.completedPomodoros === "number" && item.completedPomodoros >= 0
                ? item.completedPomodoros
                : 0,
          }))
          .filter((item) => item.label.trim().length > 0)
      : [];

    const savedSubjects = Array.isArray(raw.manualSubjects)
      ? raw.manualSubjects.filter((s: unknown): s is string => typeof s === "string" && s.trim().length > 0)
      : [];
    const inferredSubjects = manualChecklist.map((i) => i.subject);
    const manualSubjects = Array.from(new Set([...savedSubjects, ...inferredSubjects]));

    return {
      checkInsToday: Boolean(raw.checkInsToday),
      nextCheckInAt: typeof raw.nextCheckInAt === "number" ? raw.nextCheckInAt : null,
      lessonTarget: typeof raw.lessonTarget === "number" ? raw.lessonTarget : null,
      timeTargetMinutes: typeof raw.timeTargetMinutes === "number" ? raw.timeTargetMinutes : null,
      sessionStartedAt: typeof raw.sessionStartedAt === "number" ? raw.sessionStartedAt : null,
      completedLessonIds,
      completedItems,
      targetReachedShown: Boolean(raw.targetReachedShown),
      timeAnchorShown: Boolean(raw.timeAnchorShown),
      manualSubjects,
      manualChecklist,
      offlinePomodoros: typeof raw.offlinePomodoros === "number" ? raw.offlinePomodoros : 0,
    };
  } catch {
    return EMPTY_STUDY_SESSION;
  }
};

export const writeStudySession = (next: StudySession) => {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  window.dispatchEvent(new CustomEvent(STUDY_SESSION_EVENT));
};

export const updateStudySession = (patch: Partial<StudySession>): StudySession => {
  const updated = { ...readStudySession(), ...patch };
  writeStudySession(updated);
  return updated;
};

export const clearStudySession = () => {
  writeStudySession(EMPTY_STUDY_SESSION);
};

export const recordSessionActivityCompleted = (
  activityKey: string,
  options?: { isWorksheet?: boolean },
): boolean => {
  const current = readStudySession();
  if (!activityKey) return false;

  const completedItems = current.completedItems.includes(activityKey)
    ? current.completedItems
    : [...current.completedItems, activityKey];

  const completedLessonIds =
    options?.isWorksheet && !current.completedLessonIds.includes(activityKey)
      ? [...current.completedLessonIds, activityKey]
      : current.completedLessonIds;

  const hitTarget =
    current.lessonTarget !== null &&
    current.lessonTarget > 0 &&
    !current.targetReachedShown &&
    completedItems.length >= current.lessonTarget;

  writeStudySession({
    ...current,
    completedItems,
    completedLessonIds,
    targetReachedShown: hitTarget ? true : current.targetReachedShown,
  });

  return hitTarget;
};

export const recordSessionLessonCompleted = (lessonId: string): boolean =>
  recordSessionActivityCompleted(lessonId, { isWorksheet: true });

export const removeSessionLessonCompleted = (lessonId: string) => {
  const current = readStudySession();
  writeStudySession({
    ...current,
    completedLessonIds: current.completedLessonIds.filter((id) => id !== lessonId),
    completedItems: current.completedItems.filter((id) => id !== lessonId),
  });
};

export const addManualSubject = (subject: string) => {
  const trimmed = subject.trim();
  if (!trimmed) return;
  const current = readStudySession();
  if (current.manualSubjects.some((s) => s.toLowerCase() === trimmed.toLowerCase())) return;
  writeStudySession({
    ...current,
    manualSubjects: [...current.manualSubjects, trimmed],
  });
};

export const removeManualSubject = (subject: string) => {
  const current = readStudySession();
  writeStudySession({
    ...current,
    manualSubjects: current.manualSubjects.filter((s) => s !== subject),
    manualChecklist: current.manualChecklist.filter((item) => item.subject !== subject),
  });
};

export const addManualChecklistItem = (
  label: string,
  subject = "General",
  estimatedPomodoros: number | null = null,
) => {
  const trimmedLabel = label.trim();
  if (!trimmedLabel) return;
  const trimmedSubject = subject.trim() || "General";
  const cleanEstimate =
    estimatedPomodoros && estimatedPomodoros > 0 ? Math.floor(estimatedPomodoros) : null;

  const current = readStudySession();
  const manualSubjects = current.manualSubjects.includes(trimmedSubject)
    ? current.manualSubjects
    : [...current.manualSubjects, trimmedSubject];

  writeStudySession({
    ...current,
    manualSubjects,
    manualChecklist: [
      ...current.manualChecklist,
      {
        id: `manual-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        subject: trimmedSubject,
        label: trimmedLabel,
        done: false,
        completedAt: null,
        estimatedPomodoros: cleanEstimate,
        completedPomodoros: 0,
      },
    ],
  });
};

export const toggleManualChecklistItem = (id: string) => {
  const current = readStudySession();
  writeStudySession({
    ...current,
    manualChecklist: current.manualChecklist.map((item) =>
      item.id === id
        ? {
            ...item,
            done: !item.done,
            completedAt: !item.done ? Date.now() : null,
          }
        : item,
    ),
  });
};

export const incrementManualChecklistPomodoro = (id: string) => {
  const current = readStudySession();
  writeStudySession({
    ...current,
    offlinePomodoros: current.offlinePomodoros + 1,
    manualChecklist: current.manualChecklist.map((item) =>
      item.id === id ? { ...item, completedPomodoros: item.completedPomodoros + 1 } : item,
    ),
  });
};

export const removeManualChecklistItem = (id: string) => {
  const current = readStudySession();
  writeStudySession({
    ...current,
    manualChecklist: current.manualChecklist.filter((item) => item.id !== id),
  });
};
