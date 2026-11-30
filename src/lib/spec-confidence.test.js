import { describe, expect, it } from "bun:test";
import { oldestFirst } from "./spec-confidence";

describe("confidence focus order", () => {
  it("brings back the least recently rated objective first, per rating", () => {
    const groups = oldestFirst({ a: "notyet", b: "notyet", c: "almost", d: "gotit", gone: "notyet" }, { a: 300, b: 100, c: 50, d: 10 }, ["a", "b", "c", "d"]);
    expect(groups.notyet).toEqual(["b", "a"]);
    expect(groups.almost).toEqual(["c"]);
    expect(groups.gotit).toEqual(["d"]);
  });

  it("treats ratings saved before times were kept as the oldest", () => {
    expect(oldestFirst({ a: "notyet", b: "notyet" }, { a: 100 }, ["a", "b"]).notyet).toEqual(["b", "a"]);
  });
});
