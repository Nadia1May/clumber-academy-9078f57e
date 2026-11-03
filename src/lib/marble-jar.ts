export type Energy = "low" | "steady" | "high";
export type MenuItem = { id: string; energy: Energy; title: string; note: string };
export type PlannedItem = { key: string; itemId: string; done: boolean };
export type JarState = { week: string; planned: PlannedItem[]; earned: number; placed: number };

export const JAR_EVENT = "clumber-marble-jar";
const KEY = "clumber-marble-jar";
export const JAR_CAPACITY = 20;

export const MENU: MenuItem[] = [
  { id: "cards5", energy: "low", title: "Flip 5 revision cards", note: "About 5 minutes, sofa friendly" },
  { id: "rate", energy: "low", title: "Rate 3 points on my confidence map", note: "Just tapping, no writing" },
  { id: "objectives", energy: "low", title: "Read one lesson's objectives", note: "A gentle look ahead" },
  { id: "chunk", energy: "steady", title: "Read one concept chunk", note: "Untimed reading" },
  { id: "redcards", energy: "steady", title: "Revisit my not yet cards", note: "Skip any that feel too much" },
  { id: "pack", energy: "high", title: "Work through one lesson pack", note: "Around 25 minutes, breaks built in" },
  { id: "exam", energy: "high", title: "Try one set of exam questions", note: "Mark schemes are there to help" },
];

/** Monday of the current week, as YYYY-MM-DD. */
export function weekKey(d = new Date()): string {
  const m = new Date(d); m.setHours(0, 0, 0, 0);
  m.setDate(m.getDate() - ((m.getDay() + 6) % 7));
  return `${m.getFullYear()}-${String(m.getMonth() + 1).padStart(2, "0")}-${String(m.getDate()).padStart(2, "0")}`;
}

/** New week: unfinished picks roll over guilt-free, marbles stay in the jar. */
export function rollWeek(s: JarState, week: string): JarState {
  if (s.week === week) return s;
  return { ...s, week, planned: s.planned.filter((p) => !p.done) };
}

export function readJar(): JarState {
  const empty: JarState = { week: weekKey(), planned: [], earned: 0, placed: 0 };
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || "null") as JarState | null;
    return raw ? rollWeek({ ...empty, ...raw }, weekKey()) : empty;
  } catch { return empty; }
}

export function writeJar(s: JarState) {
  localStorage.setItem(KEY, JSON.stringify(s));
  window.dispatchEvent(new Event(JAR_EVENT));
}

export function toggleDone(s: JarState, key: string): JarState {
  const p = s.planned.find((x) => x.key === key);
  if (!p) return s;
  const done = !p.done;
  const earned = Math.max(s.placed, s.earned + (done ? 1 : -1));
  return { ...s, earned, planned: s.planned.map((x) => (x.key === key ? { ...x, done } : x)) };
}

export function placeMarble(s: JarState): JarState {
  return s.placed < s.earned ? { ...s, placed: s.placed + 1 } : s;
}
