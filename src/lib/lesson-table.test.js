import { describe, expect, it } from "vitest";
import { hasReadingHtml, lessonReadingHtml, lessonTableHtml, splitAtTables } from "./lesson-table";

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
  it("keeps old plain-text readings out of the HTML path", () => {
    expect(hasReadingHtml("Plain **bold** with CO<sub>2</sub> and pH < 7")).toBe(false);
    expect(hasReadingHtml("<p>Hello</p>")).toBe(true);
  });
  it("shows HTML readings safely, with loose lines as paragraphs and bullets", () => {
    const html = lessonReadingHtml('<h2 onclick="x()">Cells</h2>\n\nA **key** idea<script>alert(1)</script>\nsecond line\n\n- one\n- two\n\n<p style="color:red">Done</p>');
    expect(html).toBe("<h3>Cells</h3>\n<p>A <strong>key</strong> idea<br />second line</p>\n<ul><li>one</li><li>two</li></ul>\n<p>Done</p>");
  });
});
