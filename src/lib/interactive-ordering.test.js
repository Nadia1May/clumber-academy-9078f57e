import { expect, test } from "bun:test";
import { moveToPosition } from "./interactive-ordering";

test("dragging a card down puts it in the dropped position", () => {
  expect(moveToPosition(["Unzip", "Pair", "Join"], 0, 2)).toEqual(["Pair", "Join", "Unzip"]);
});

test("dragging a card up puts it in the dropped position", () => {
  expect(moveToPosition(["Unzip", "Pair", "Join"], 2, 0)).toEqual(["Join", "Unzip", "Pair"]);
});

test("an invalid or unchanged drop leaves the order intact", () => {
  expect(moveToPosition(["Unzip", "Pair"], 0, 0)).toEqual(["Unzip", "Pair"]);
  expect(moveToPosition(["Unzip", "Pair"], 0, 4)).toEqual(["Unzip", "Pair"]);
});
