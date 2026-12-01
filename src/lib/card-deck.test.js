import { expect, test } from "bun:test";
import { cardReviewDelay, finishCard, skipCard, unlockedCardIds, waterfallQueue, rateInRound } from "./card-deck";

test("a skipped card comes back at the end of the deck", () => {
  expect(skipCard(["a", "b", "c"])).toEqual(["b", "c", "a"]);
});

test("skipping the last card left keeps it in place", () => {
  expect(skipCard(["a"])).toEqual(["a"]);
});

test("rating a card moves on to the next one", () => {
  expect(finishCard(["a", "b", "c"])).toEqual(["b", "c"]);
});

test("only completed lessons unlock their explicitly linked cards", () => {
  const lessons = [
    { id: "done", blocks: [{ kind: "linkedcards", card_ids: ["a", "shared"] }] },
    { id: "read", blocks: [{ kind: "linkedcards", card_ids: ["b"] }] },
    { id: "new", blocks: [{ kind: "linkedcards", card_ids: ["c"] }] },
  ];
  expect([...unlockedCardIds(lessons, { done: "completed", read: "viewed" })]).toEqual(["a", "shared"]);
});

test("mixed review scatters greens after every two challenge cards without duplicates", () => {
  const ratings = { r1: "red", r2: "red", r3: "red", a: "amber", g1: "green", g2: "green" };
  expect(waterfallQueue(["g1", "a", "r1", "g2", "r2", "r3"], ratings, {}, 0))
    .toEqual(["r1", "r2", "g1", "r3", "a", "g2"]);
});

test("a deck without greens still includes all its challenges once", () => {
  expect(waterfallQueue(["a", "r", "n", "r"], { a: "amber", r: "red" }, {}, 0)).toEqual(["r", "a", "n"]);
});

test("red cards return once later in a round", () => {
  const next = rateInRound(["r", "a", "b", "g", "c"], "red", false);
  expect(next).toEqual(["a", "b", "g", "r", "c"]);
  expect(rateInRound(["r", "c"], "red", true)).toEqual(["c"]);
});

test("amber and green cards finish without a same-round repeat", () => {
  expect(rateInRound(["a", "g"], "amber", false)).toEqual(["g"]);
  expect(rateInRound(["g", "a"], "green", false)).toEqual(["a"]);
});

test("recall ratings schedule red after one day, amber after three and green after seven", () => {
  const day = 86400000;
  expect(cardReviewDelay("red")).toBe(day);
  expect(cardReviewDelay("amber")).toBe(3 * day);
  expect(cardReviewDelay("green")).toBe(7 * day);
  const ratings = { r: "red", a: "amber", g: "green" };
  const times = { r: 0, a: 0, g: 0 };
  expect(waterfallQueue(["r", "a", "g"], ratings, times, 0)).toEqual([]);
  expect(waterfallQueue(["r", "a", "g"], ratings, times, day)).toEqual(["r", "g"]);
});

test("exam mode includes cards even when their review date is later", () => {
  expect(waterfallQueue(["r", "a", "g"], { r: "red", a: "amber", g: "green" }, { r: 0, a: 0, g: 0 }, 0, true))
    .toEqual(["r", "a", "g"]);
});