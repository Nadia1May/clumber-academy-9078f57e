import { describe, expect, it } from "vitest";
import { hasReadingHtml, lessonReadingHtml, lessonTableHtml, splitAtTables, splitConceptReading, tablePictureIndices } from "./lesson-table";

describe("tables in lesson readings", () => {
  it("resolves multiple uploaded pictures in one cell with descriptions", () => {
    const html = lessonTableHtml('<table><tr><td>[picture 1][picture 2]</td></tr></table>', [
      { src: "https://example.test/one.png", alt: 'First "diagram"' },
      { src: "data:image/png;base64,aGVsbG8=", alt: "Second diagram" },
    ]);
    expect(html.match(/<img /g)).toHaveLength(2);
    expect(html).toContain('alt="First &quot;diagram&quot;"');
    expect(html).toContain('alt="Second diagram"');
    expect(html).not.toContain("[picture");
  });
  it("preserves standalone markers inside tables and tracks all placed pictures", () => {
    const table = '<table><tr><td>\n[picture 1]\n[picture 2]\n</td></tr></table>';
    expect(splitConceptReading(`Intro\n${table}\n[picture 3]`).map(part => part.type)).toEqual(["text", "table", "picture"]);
    expect(tablePictureIndices(table)).toEqual([0, 1]);
  });
  it("omits removed pictures and rejects executable image sources", () => {
    const html = lessonTableHtml('<table><tr><td>[picture 1][picture 2][picture 3]<img src="javascript:alert(1)" onerror="x()"></td></tr></table>', [
      { src: "", alt: "Removed" }, { src: "javascript:alert(1)" }, { src: "data:image/svg+xml;base64,abc" },
    ]);
    expect(html).not.toContain("<img");
    expect(html).not.toContain("[picture");
  });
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
