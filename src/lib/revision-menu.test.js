import { describe, expect, it } from "bun:test";
import { focusCodes } from "./revision-menu";

describe("revision menu focus", () => {
  it("picks at most three points, red before amber, and never a secure one", () => {
    expect(focusCodes({ notyet: ["r1", "r2"], almost: ["a1", "a2"], gotit: ["g1"] })).toEqual(["r1", "r2", "a1"]);
  });
  it("is empty until something is rated red or amber", () => {
    expect(focusCodes({ notyet: [], almost: [], gotit: ["g1"] })).toEqual([]);
  });
});
