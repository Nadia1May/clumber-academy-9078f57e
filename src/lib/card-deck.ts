import type { Confidence } from "@/lib/card-confidence";
import type { LessonState } from "@/lib/worksheet-progress";

/** Skipping sends the current card to the back of the deck, so it comes round again at the end. */
export const skipCard = (queue: string[]): string[] => {
  const first = queue[0];
  if (queue.length < 2 || first === undefined) return queue;
  return [...queue.slice(1), first];
};

/** Rating a card finishes it for this round. */
export const finishCard = (queue: string[]): string[] => queue.slice(1);

/** Only explicit card links from completed lessons unlock cards, not matching topic names. */
export const unlockedCardIds = (
  lessons: { id: string; blocks: { kind: string; card_ids?: string[] }[] }[],
  progress: Record<string, LessonState>,
): Set<string> => new Set(lessons.flatMap((lesson) => progress[lesson.id] === "completed"
  ? lesson.blocks.flatMap((block) => block.kind === "linkedcards" ? block.card_ids ?? [] : [])
  : []));

const DAY = 24 * 60 * 60 * 1000;
export const cardReviewDelay = (rating: Confidence): number => ({ red: 1, amber: 3, green: 7 })[rating] * DAY;

/** Due challenges first, with a familiar green after every two challenges when available. */
export const waterfallQueue = (
  ids: string[], ratings: Record<string, Confidence>, ratedAt: Record<string, number>, now: number,
  practiceAll = false,
): string[] => {
  const unique = [...new Set(ids)];
  const due = (id: string) => {
    const rating = ratings[id];
    const time = ratedAt[id];
    return practiceAll || !rating || time === undefined || time + cardReviewDelay(rating) <= now;
  };
  const oldest = (a: string, b: string) => (ratedAt[a] ?? 0) - (ratedAt[b] ?? 0);
  const challenges = unique.filter((id) => ratings[id] !== "green" && due(id))
    .sort((a, b) => ({ red: 0, amber: 1, green: 3, unrated: 2 })[ratings[a] ?? "unrated"]
      - ({ red: 0, amber: 1, green: 3, unrated: 2 })[ratings[b] ?? "unrated"] || oldest(a, b));
  const greens = unique.filter((id) => ratings[id] === "green").sort(oldest);
  const dueGreens = greens.filter(due);
  const boosters = greens.filter((id) => !due(id)).slice(0, Math.max(0, Math.ceil(challenges.length / 2) - dueGreens.length));
  const wins = [...dueGreens, ...boosters];
  const queue: string[] = [];
  while (challenges.length || wins.length) {
    queue.push(...challenges.splice(0, 2), ...wins.splice(0, 1));
  }
  return queue;
};

/** A red gets one extra try later in the round, never an endless loop. */
export const rateInRound = (queue: string[], rating: Confidence, repeated: boolean): string[] => {
  const id = queue[0];
  const remaining = finishCard(queue);
  if (rating !== "red" || repeated || id === undefined) return remaining;
  return [...remaining.slice(0, 3), id, ...remaining.slice(3)];
};