/** Today's optional check-in session, kept in the browser so it follows the learner onto every page. */
export type CheckInSession = {
  day: string;
  intervalMins: number;
  workStartedAt: number;
  nextAt: number;
};

const STORAGE_KEY = "clumber-check-in-session";
export const CHECK_IN_EVENT = "clumber-check-in-session";
export const SNOOZE_MINUTES = 10;

const MINUTE = 60 * 1000;
const dayOf = (now: number) => new Date(now).toDateString();

/** Starts (or restarts after a break) the working stretch that leads to the next check-in. */
export const beginCheckIn = (now: number, intervalMins: number): CheckInSession => ({
  day: dayOf(now),
  intervalMins,
  workStartedAt: now,
  nextAt: now + intervalMins * MINUTE,
});

/** Snoozing keeps the working stretch running and asks again in ten minutes. */
export const snoozeCheckIn = (session: CheckInSession, now: number): CheckInSession => ({
  ...session,
  nextAt: now + SNOOZE_MINUTES * MINUTE,
});

/** A changed preference moves the next check-in without restarting the working stretch. */
export const withInterval = (session: CheckInSession, intervalMins: number): CheckInSession => ({
  ...session,
  intervalMins,
  nextAt: session.workStartedAt + intervalMins * MINUTE,
});

export const checkInDue = (session: CheckInSession, now: number) => now >= session.nextAt;

export const workedMinutes = (session: CheckInSession, now: number) =>
  Math.max(1, Math.round((now - session.workStartedAt) / MINUTE));

/** Check-ins are opt-in each day, so yesterday's choice never carries over. */
export const sessionForToday = (value: unknown, now: number): CheckInSession | null => {
  if (!value || typeof value !== "object") return null;
  const raw = value as Partial<CheckInSession>;
  if (
    raw.day !== dayOf(now) ||
    typeof raw.intervalMins !== "number" ||
    typeof raw.workStartedAt !== "number" ||
    typeof raw.nextAt !== "number"
  )
    return null;
  return { day: raw.day, intervalMins: raw.intervalMins, workStartedAt: raw.workStartedAt, nextAt: raw.nextAt };
};

export const readCheckInSession = (): CheckInSession | null => {
  if (typeof window === "undefined") return null;
  try {
    return sessionForToday(JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "null"), Date.now());
  } catch {
    return null;
  }
};

export const writeCheckInSession = (session: CheckInSession | null) => {
  if (typeof window === "undefined") return;
  if (session) window.localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
  else window.localStorage.removeItem(STORAGE_KEY);
  window.dispatchEvent(new CustomEvent(CHECK_IN_EVENT));
};
