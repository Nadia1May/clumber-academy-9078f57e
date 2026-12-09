import { linkStudentDevice, saveStudentLesson } from "./students.functions";
import { readWorksheetProgress, writeWorksheetProgress, type LessonState } from "./worksheet-progress";

const KEY = "clumber-student-account";
export const STUDENT_ACCOUNT_EVENT = "clumber-student-account";
export type StudentAccount = { code: string; firstName: string; modules: string[] };

export const readStudentAccount = (): StudentAccount | null => {
  if (typeof window === "undefined") return null;
  try {
    const value = JSON.parse(window.localStorage.getItem(KEY) ?? "null") as StudentAccount | null;
    return value && typeof value.code === "string" ? value : null;
  } catch {
    return null;
  }
};

/** The ticks live in the account, so clearing them here stops the next student on a shared device inheriting them. */
export const unlinkStudentAccount = () => {
  window.localStorage.removeItem(KEY);
  writeWorksheetProgress({});
  window.dispatchEvent(new CustomEvent(STUDENT_ACCOUNT_EVENT));
};

/** Joins this device to the account behind a code; false when the code is not recognised. */
export const linkStudentAccount = async (code: string) => {
  const current = readStudentAccount();
  if (current && current.code !== code) unlinkStudentAccount();
  const link = await linkStudentDevice({ data: { code, progress: readWorksheetProgress() } });
  if (!link) return false;
  window.localStorage.setItem(KEY, JSON.stringify({ code, firstName: link.firstName, modules: link.modules }));
  writeWorksheetProgress(link.progress);
  window.dispatchEvent(new CustomEvent(STUDENT_ACCOUNT_EVENT));
  return true;
};

/** Sends a lesson tick to the student's account when this device is linked; quiet when it is not. */
export const saveLessonForStudent = (worksheetId: string, state: LessonState) => {
  const account = readStudentAccount();
  if (!account) return;
  void saveStudentLesson({ data: { code: account.code, worksheetId, state } }).catch(() => undefined);
};
