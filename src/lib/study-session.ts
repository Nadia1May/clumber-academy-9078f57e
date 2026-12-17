export type StudySession = {
  checkInsToday: boolean;
  /** Epoch ms for the next gentle check-in popup. */
  nextCheckInAt: number | null;
  /** Optional lesson goal for today. */
  lessonTarget: number | null;
  /** Optional time anchor for today in minutes. */
  timeTargetMinutes: number | null;
  /** Epoch ms when the current time anchor was started. */
  sessionStartedAt: number | null;
  /** Unique worksheet IDs marked completed during this session (prevents double-counting). */
  completedLessonIds: string[];
  /** Whether the lesson target modal has already been shown for the current goal. */
  targetReachedShown: boolean;
  /** Whether the time anchor heads-up modal has already been shown for the current time anchor. */
  timeAnchorShown: boolean;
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
  targetReachedShown: false,
  timeAnchorShown: false,
};

export const readStudySession = (): StudySession => {
  if (typeof window === "undefined") return EMPTY_STUDY_SESSION;
  try {
    const raw = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "null");
    if (!raw || typeof raw !== "object") return EMPTY_STUDY_SESSION;
    return {
      checkInsToday: Boolean(raw.checkInsToday),
      nextCheckInAt: typeof raw.nextCheckInAt === "number" ? raw.nextCheckInAt : null,
      lessonTarget: typeof raw.lessonTarget === "number" ? raw.lessonTarget : null,
      timeTargetMinutes: typeof raw.timeTargetMinutes === "number" ? raw.timeTargetMinutes : null,
      sessionStartedAt: typeof raw.sessionStartedAt === "number" ? raw.sessionStartedAt : null,
      completedLessonIds: Array.isArray(raw.completedLessonIds)
        ? raw.completedLessonIds.filter((id: unknown): id is string => typeof id === "string")
        : [],
      targetReachedShown: Boolean(raw.targetReachedShown),
      timeAnchorShown: Boolean(raw.timeAnchorShown),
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

/**
 * Call this when a lesson is marked completed in a worksheet.
 * Returns true if the student just hit their lesson target for the first time.
 */
export const recordSessionLessonCompleted = (lessonId: string): boolean => {
  const current = readStudySession();
  if (!lessonId || current.completedLessonIds.includes(lessonId)) return false;

  const completedLessonIds = [...current.completedLessonIds, lessonId];
  const hitTarget =
    current.lessonTarget !== null &&
    current.lessonTarget > 0 &&
    !current.targetReachedShown &&
    completedLessonIds.length >= current.lessonTarget;

  writeStudySession({
    ...current,
    completedLessonIds,
    targetReachedShown: hitTarget ? true : current.targetReachedShown,
  });

  return hitTarget;
};

/** Removes a lesson ID if a student unticks "Mark as completed". */
export const removeSessionLessonCompleted = (lessonId: string) => {
  const current = readStudySession();
  if (!current.completedLessonIds.includes(lessonId)) return;
  writeStudySession({
    ...current,
    completedLessonIds: current.completedLessonIds.filter((id) => id !== lessonId),
  });
};
