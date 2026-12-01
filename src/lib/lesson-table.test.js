import { describe, expect, it } from "vitest";
import { lessonTableHtml, splitAtTables } from "./lesson-table";

describe("tables in lesson readings", () => {
  it("keeps the text before and after a table as plain text", () => {
    const parts = splitAtTables("Intro **bold**\n<table><tr><td>A</td></tr></table>\n- after");
    expect(parts.map((part) => part.type)).toEqual(["text", "table", "text"]);
    expect(parts[0]).toEqual({ type: "text", text: "Intro **bold**" });
  });
  it("leaves readings without a table untouched", () => {
    expect(splitAtTables("Just text")).toEqual([{ type: "text", text: "Just text" }]);
  });
  it("removes anything unsafe from a pasted table", () => {
    const html = lessonTableHtml('<table onclick="x()"><tr><td>**CO<sub>2</sub>**<script>alert(1)</script><a href="https://x.test">link</a></td></tr></table>');
    expect(html).toBe("<table><tr><td><strong>CO<sub>2</sub></strong>link</td></tr></table>");
  });
});
