import { describe, expect, it } from "bun:test";
import { scaledMinutes } from "./student-profile";

describe("scaledMinutes", () => {
  it("keeps standard time unchanged", () => expect(scaledMinutes(4, "none")).toBe(4));
  it("adds 25% extra time", () => expect(scaledMinutes(4, "25")).toBe(5));
  it("adds 50% extra time", () => expect(scaledMinutes(4, "50")).toBe(6));
  it("removes countdowns when self-paced", () => expect(scaledMinutes(4, "self")).toBeNull());
});
