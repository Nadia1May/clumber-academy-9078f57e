import { expect, test } from "bun:test";
import { billingOptions, supportAllowances } from "./course-pricing";

test("every option includes a free 20-minute consultation before starting", () => {
  expect(supportAllowances.pure.consultationMinutes).toBe(20);
  expect(supportAllowances.supported.consultationMinutes).toBe(20);
  expect(supportAllowances.pod.consultationMinutes).toBe(20);
});

test("only Supported and Pod have a 20-minute one-to-one check-in per module", () => {
  expect(supportAllowances.pure.checkInMinutesPerModule).toBe(0);
  expect(supportAllowances.supported.checkInMinutesPerModule).toBe(20);
  expect(supportAllowances.pod.checkInMinutesPerModule).toBe(20);
});

test("Pod includes one bookable 20-minute individual check-in per module", () => {
  expect(supportAllowances.pod.checkInMinutesPerModule).toBe(20);
});

test("Pod includes the weekly group hour without an extra weekly drop-in hour", () => {
  expect(supportAllowances.pod.weeklyGroupMinutes).toBe(60);
  expect(supportAllowances.pod.weeklyDropInMinutes).toBe(0);
});

test("Supported retains its weekly drop-in and a 20-minute check-in per module", () => {
  expect(supportAllowances.supported.weeklyDropInMinutes).toBe(60);
  expect(supportAllowances.supported.checkInMinutesPerModule).toBe(20);
});

test("Pure Self-Paced costs £45 for one module", () => {
  expect(billingOptions.module.pure.price).toBe("£45");
});

test("Supported Self-Paced costs £65 for one module", () => {
  expect(billingOptions.module.supported.price).toBe("£65");
});

test("the Pure two-module term pass costs £85", () => {
  expect(billingOptions.term.pure.price).toBe("£85");
});

test("the Supported two-module term pass costs £120", () => {
  expect(billingOptions.term.supported.price).toBe("£120");
});

test("the Pure full six-module course costs £240", () => {
  expect(billingOptions.year.pure.price).toBe("£240");
});

test("the Supported full six-module course costs £350", () => {
  expect(billingOptions.year.supported.price).toBe("£350");
});

test("Weekly Small Pod costs £150 for one module", () => {
  expect(billingOptions.module.pod.price).toBe("£150");
});

test("the Weekly Small Pod two-module term pass costs £290", () => {
  expect(billingOptions.term.pod.price).toBe("£290");
});

test("the Weekly Small Pod full six-module course costs £850", () => {
  expect(billingOptions.year.pod.price).toBe("£850");
});
