import { expect, test } from "bun:test";
import { billingOptions } from "./course-pricing";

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
