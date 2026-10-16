import { describe, expect, test } from "bun:test";
import { formatBlogDate, resolveCta } from "./blog-format";

describe("blog dates", () => {
  test("shows dates in British English order", () => {
    expect(formatBlogDate("2026-09-18")).toBe("18 September 2026");
  });
});

describe("blog call to action", () => {
  test("blank fields fall back to the consultation invite", () => {
    expect(resolveCta({}).link).toBe("/contact");
    expect(resolveCta({}).label).toBe("Book a free consultation");
  });
  test("custom fields are kept", () => {
    expect(resolveCta({ cta_label: "View fees", cta_link: "/tuition" })).toMatchObject({ label: "View fees", link: "/tuition" });
  });
});
