export type ExtraTime = "none" | "25" | "50" | "self";

export type StudentProfile = {
  level: string;
  year: string;
  board: string;
  extraTime: ExtraTime;
  /** Minutes between gentle check-ins (e.g. 20). */
  checkInMinutes?: number;
  /** Minutes for a break countdown when taking a break (e.g. 10). */
  breakMinutes?: number;
  /** Id of the course chosen on the Student Hub, see src/lib/courses. */
  course?: string;
};

const STORAGE_KEY = "clumber-student-profile";
export const PROFILE_EVENT = "clumber-student-profile";

export const EXTRA_TIME_OPTIONS: { value: ExtraTime; label: string }[] = [
  { value: "none", label: "Standard time" },
  { value: "25", label: "25% extra time" },
  { value: "50", label: "50% extra time" },
  { value: "self", label: "Self-paced, no countdowns" },
];

export const CHECK_IN_INTERVAL_OPTIONS = [15, 20, 30, 45] as const;
export const BREAK_DURATION_OPTIONS = [5, 10, 15] as const;

export const DEFAULT_CHECK_IN_MINUTES = 20;
export const DEFAULT_BREAK_MINUTES = 10;

/** Scales an activity's minutes to the student's access arrangement. Self-paced returns null (no countdown). */
export const scaledMinutes = (minutes: number, extraTime: ExtraTime): number | null => {
  if (extraTime === "self") return null;
  const factor = extraTime === "25" ? 1.25 : extraTime === "50" ? 1.5 : 1;
  return Math.round(minutes * factor * 2) / 2;
};

export const readStudentProfile = (): StudentProfile | null => {
  if (typeof window === "undefined") return null;
  try {
    const value = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "null");
    if (!value || typeof value !== "object") return null;
    const raw = value as StudentProfile;
    return {
      ...raw,
      checkInMinutes: raw.checkInMinutes ?? DEFAULT_CHECK_IN_MINUTES,
      breakMinutes: raw.breakMinutes ?? DEFAULT_BREAK_MINUTES,
    };
  } catch {
    return null;
  }
};

export const writeStudentProfile = (profile: StudentProfile | null) => {
  if (typeof window === "undefined") return;
  if (profile) window.localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
  else window.localStorage.removeItem(STORAGE_KEY);
  window.dispatchEvent(new CustomEvent(PROFILE_EVENT));
};
