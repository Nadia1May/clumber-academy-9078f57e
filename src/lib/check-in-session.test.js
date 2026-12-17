import { describe, expect, it } from "bun:test";
import { beginCheckIn, checkInDue, sessionForToday, snoozeCheckIn, workedMinutes } from "./check-in-session";

const MIN = 60 * 1000;
const start = new Date(2026, 11, 17, 9, 0).getTime();

describe("gentle check-ins", () => {
  it("are off until the learner sets them up", () => {
    expect(sessionForToday(null, start)).toBeNull();
  });

  it("arrive after the learner's chosen time", () => {
    const session = beginCheckIn(start, 20);
    expect(checkInDue(session, start + 19 * MIN)).toBe(false);
    expect(checkInDue(session, start + 20 * MIN)).toBe(true);
    expect(workedMinutes(session, start + 20 * MIN)).toBe(20);
  });

  it("snooze for 10 minutes and keep counting the time worked", () => {
    const snoozed = snoozeCheckIn(beginCheckIn(start, 20), start + 20 * MIN);
    expect(checkInDue(snoozed, start + 29 * MIN)).toBe(false);
    expect(checkInDue(snoozed, start + 30 * MIN)).toBe(true);
    expect(workedMinutes(snoozed, start + 30 * MIN)).toBe(30);
  });

  it("do not carry over to the next day", () => {
    const session = beginCheckIn(start, 20);
    expect(sessionForToday(session, start + 5 * MIN)).toEqual(session);
    expect(sessionForToday(session, start + 24 * 60 * MIN)).toBeNull();
  });
});
