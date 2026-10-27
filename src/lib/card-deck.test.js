import { expect, test } from "bun:test";
import { finishCard, skipCard } from "./card-deck";

test("a skipped card comes back at the end of the deck", () => {
  expect(skipCard(["a", "b", "c"])).toEqual(["b", "c", "a"]);
});

test("skipping the last card left keeps it in place", () => {
  expect(skipCard(["a"])).toEqual(["a"]);
});

test("rating a card moves on to the next one", () => {
  expect(finishCard(["a", "b", "c"])).toEqual(["b", "c"]);
});