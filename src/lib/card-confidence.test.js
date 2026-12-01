import { expect, test } from "bun:test";
import { readCardConfidence, readCardRatingTimes, setCardConfidence } from "./card-confidence";

test("repeating a recall rating keeps it and only writes card storage, not objective RAG", () => {
  const original = globalThis.window;
  const values = new Map([["clumber-spec-confidence", '{"objective":"amber"}']]);
  globalThis.window = {
    localStorage: { getItem: (key) => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) },
    dispatchEvent: () => true,
  };
  try {
    setCardConfidence("card", "green");
    setCardConfidence("card", "green");
    expect(readCardConfidence()).toEqual({ card: "green" });
    expect(readCardRatingTimes()["card"]).toBeGreaterThan(0);
    expect(values.get("clumber-spec-confidence")).toBe('{"objective":"amber"}');
    expect([...values.keys()].sort()).toEqual(["clumber-card-confidence", "clumber-card-confidence-times", "clumber-spec-confidence"]);
  } finally {
    if (original === undefined) delete globalThis.window;
    else globalThis.window = original;
  }
});