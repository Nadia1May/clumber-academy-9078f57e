/**
 * Light formatting for teacher-written lesson text, stored as plain text:
 * **bold**, *italic*, __underline__, and lines starting with "- " become bullet points.
 * Parsed into tokens (never raw HTML) so student pages stay safe.
 */
export type InlineToken = { text: string; bold?: boolean; italic?: boolean; underline?: boolean };
export type RichBlock = { type: "paragraph"; lines: InlineToken[][] } | { type: "list"; items: InlineToken[][] };

const MARKERS: { mark: string; style: keyof Omit<InlineToken, "text"> }[] = [
  { mark: "**", style: "bold" },
  { mark: "__", style: "underline" },
  { mark: "*", style: "italic" },
];

export function parseInline(source: string, inherited: Omit<InlineToken, "text"> = {}): InlineToken[] {
  const tokens: InlineToken[] = [];
  let buffer = "";
  let i = 0;
  const flush = () => {
    if (buffer) tokens.push({ text: buffer, ...inherited });
    buffer = "";
  };
  while (i < source.length) {
    const marker = MARKERS.find(({ mark }) => source.startsWith(mark, i));
    if (marker) {
      const close = source.indexOf(marker.mark, i + marker.mark.length);
      if (close > i + marker.mark.length) {
        flush();
        tokens.push(...parseInline(source.slice(i + marker.mark.length, close), { ...inherited, [marker.style]: true }));
        i = close + marker.mark.length;
        continue;
      }
    }
    buffer += source[i];
    i += 1;
  }
  flush();
  return tokens;
}

const BULLET = /^\s*[-•]\s+/;

export function parseRichText(text: string): RichBlock[] {
  const blocks: RichBlock[] = [];
  for (const line of text.replace(/\r\n/g, "\n").split("\n")) {
    const last = blocks[blocks.length - 1];
    if (BULLET.test(line)) {
      const item = parseInline(line.replace(BULLET, ""));
      if (last?.type === "list") last.items.push(item);
      else blocks.push({ type: "list", items: [item] });
    } else if (line.trim() === "") {
      if (last) blocks.push({ type: "paragraph", lines: [] });
    } else if (last?.type === "paragraph" && last.lines.length > 0) {
      last.lines.push(parseInline(line));
    } else {
      blocks.push({ type: "paragraph", lines: [parseInline(line)] });
    }
  }
  return blocks.filter((block) => block.type === "list" || block.lines.length > 0);
}

/** Wrap the selected text in a marker, or toggle "- " bullets on the selected lines. */
export function applyFormat(
  value: string,
  start: number,
  end: number,
  format: "bold" | "italic" | "underline" | "bullet",
): { value: string; start: number; end: number } {
  if (format === "bullet") {
    const lineStart = value.lastIndexOf("\n", start - 1) + 1;
    const nextBreak = value.indexOf("\n", end);
    const lineEnd = nextBreak === -1 ? value.length : nextBreak;
    const lines = value.slice(lineStart, lineEnd).split("\n");
    const allBulleted = lines.every((line) => BULLET.test(line));
    const replaced = lines.map((line) => (allBulleted ? line.replace(BULLET, "") : `- ${line}`)).join("\n");
    return { value: value.slice(0, lineStart) + replaced + value.slice(lineEnd), start: lineStart, end: lineStart + replaced.length };
  }
  const mark = format === "bold" ? "**" : format === "underline" ? "__" : "*";
  const selected = value.slice(start, end) || "text";
  const next = value.slice(0, start) + mark + selected + mark + value.slice(end);
  return { value: next, start: start + mark.length, end: start + mark.length + selected.length };
}

const PICTURE_LINE = /^\s*\[picture\s+(\d+)\]\s*$/i;

export type TextSegment = { type: "text"; text: string } | { type: "picture"; index: number };

/** Split reading text at "[picture 2]" lines so pictures can sit between paragraphs. Index is zero-based. */
export function splitAtPictures(text: string): TextSegment[] {
  const segments: TextSegment[] = [];
  let buffer: string[] = [];
  const flush = () => {
    const joined = buffer.join("\n").trim();
    if (joined) segments.push({ type: "text", text: joined });
    buffer = [];
  };
  for (const line of text.replace(/\r\n/g, "\n").split("\n")) {
    const match = PICTURE_LINE.exec(line);
    if (match) {
      flush();
      segments.push({ type: "picture", index: Number(match[1]) - 1 });
    } else buffer.push(line);
  }
  flush();
  return segments;
}
