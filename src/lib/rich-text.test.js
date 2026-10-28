import { describe, expect, it } from "vitest";
import { applyFormat, parseInline, parseRichText } from "./rich-text";

describe("lesson text formatting", () => {
  it("reads bold, italic and underline", () => {
    expect(parseInline("a **b** *c* __d__")).toEqual([
      { text: "a " }, { text: "b", bold: true }, { text: " " }, { text: "c", italic: true }, { text: " " }, { text: "d", underline: true },
    ]);
  });
  it("turns dash lines into one bullet list", () => {
    const blocks = parseRichText("Parts:\n- Eyepiece\n- Stage");
    expect(blocks[1]).toEqual({ type: "list", items: [[{ text: "Eyepiece" }], [{ text: "Stage" }]] });
  });
  it("wraps selected text in bold markers", () => {
    expect(applyFormat("the stage", 4, 9, "bold").value).toBe("the **stage**");
  });
  it("toggles bullets on selected lines", () => {
    const on = applyFormat("a\nb", 0, 3, "bullet").value;
    expect(on).toBe("- a\n- b");
    expect(applyFormat(on, 0, on.length, "bullet").value).toBe("a\nb");
  });
});
