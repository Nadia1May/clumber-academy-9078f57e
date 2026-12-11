import { expect, test } from "bun:test";
import { newBlock, worksheetBlockSchema, blockLabels } from "./worksheet-types";

test("every lesson tab preserves its optional recording link", () => {
  for (const kind of Object.keys(blockLabels)) {
    const block = newBlock(kind);
    const parsed = worksheetBlockSchema.parse({ ...block, audio_url: "https://example.org/reading.mp3" });
    expect(parsed.audio_url).toBe("https://example.org/reading.mp3");
  }
});

test("silent lessons require no recording", () => {
  expect(worksheetBlockSchema.parse(newBlock("concept")).audio_url).toBeUndefined();
});

test("recordings must use secure links", () => {
  expect(worksheetBlockSchema.safeParse({ ...newBlock("concept"), audio_url: "javascript:alert(1)" }).success).toBe(false);
  expect(worksheetBlockSchema.safeParse({ ...newBlock("concept"), audio_url: "http://example.org/reading.mp3" }).success).toBe(false);
});
