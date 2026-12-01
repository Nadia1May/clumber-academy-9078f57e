import sanitizeHtml from "sanitize-html";

export type ReadingPart = { type: "text"; text: string } | { type: "table"; html: string };

const TABLE = /<table[\s\S]*?<\/table>/gi;

/** Split lesson reading text around pasted <table> blocks, so the rest keeps its plain-text formatting. */
export function splitAtTables(text: string): ReadingPart[] {
  const parts: ReadingPart[] = [];
  let cursor = 0;
  const pushText = (value: string) => {
    if (value.trim()) parts.push({ type: "text", text: value.trim() });
  };
  for (const match of text.matchAll(TABLE)) {
    pushText(text.slice(cursor, match.index));
    parts.push({ type: "table", html: match[0] });
    cursor = match.index + match[0].length;
  }
  pushText(text.slice(cursor));
  return parts;
}

/** Only table tags and light text formatting survive, so a pasted table can never run code on a student page. */
export const lessonTableHtml = (html: string) =>
  sanitizeHtml(html.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>"), {
    allowedTags: ["table", "caption", "thead", "tbody", "tr", "th", "td", "strong", "b", "em", "i", "u", "sub", "sup", "br"],
    allowedAttributes: { th: ["colspan", "rowspan", "scope"], td: ["colspan", "rowspan"] },
  });
