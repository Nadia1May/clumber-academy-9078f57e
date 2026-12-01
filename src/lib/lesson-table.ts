import sanitizeHtml from "sanitize-html";
import { splitAtPictures, type TextSegment } from "./rich-text";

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

const PICTURE_MARKER = /\[picture\s+(\d+)\]/gi;
type TablePicture = { src: string; alt?: string };
const escapeAttribute = (value: string) => value.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** Tables stay intact even when a picture marker occupies its own line inside a cell. */
export function splitConceptReading(text: string): (TextSegment | { type: "table"; html: string })[] {
  return splitAtTables(text).flatMap<TextSegment | { type: "table"; html: string }>((part) => part.type === "table" ? [part] : splitAtPictures(part.text));
}

export function tablePictureIndices(html: string): number[] {
  return Array.from(html.matchAll(PICTURE_MARKER), (match) => Number(match[1]) - 1);
}

/** Resolve any number of uploaded pictures, then allow only safe image sources and table formatting. */
export const lessonTableHtml = (html: string, pictures: readonly TablePicture[] = []) => {
  const resolved = html.replace(PICTURE_MARKER, (_match, number: string) => {
    const picture = pictures[Number(number) - 1];
    return picture?.src ? `<img src="${escapeAttribute(picture.src)}" alt="${escapeAttribute(picture.alt ?? "")}" loading="lazy">` : "";
  });
  return sanitizeHtml(resolved.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>"), {
    allowedTags: ["table", "caption", "thead", "tbody", "tr", "th", "td", "strong", "b", "em", "i", "u", "sub", "sup", "br", "img"],
    allowedAttributes: { th: ["colspan", "rowspan", "scope"], td: ["colspan", "rowspan"], img: ["src", "alt", "loading"] },
    allowedSchemes: ["https"],
    allowedSchemesByTag: { img: ["https", "data"] },
    allowProtocolRelative: false,
    exclusiveFilter: (frame) => frame.tag === "img" && !/^(https:\/\/|data:image\/(png|jpeg|webp|gif);base64,)/i.test(frame.attribs["src"] ?? ""),
  });
};

const HTML_TAG = /<\/?(?!su[bp]\b)[a-z][a-z0-9]*(\s[^>]*)?\/?>/i;
const BLOCK_START = /^<\/?(p|h[1-6]|ul|ol|li|blockquote|hr|div)\b/i;
const BULLET = /^\s*[-•]\s+/;

/** True when reading text holds HTML tags (beyond <sub>/<sup>), so it is shown as HTML rather than plain text. */
export const hasReadingHtml = (text: string) => HTML_TAG.test(text);

const markers = (text: string) =>
  text
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/__(.+?)__/g, "<u>$1</u>")
    .replace(/(^|[^*\w])\*([^*\n]+?)\*(?![*\w])/g, "$1<em>$2</em>");

/**
 * Reading text written as HTML. Loose lines without their own tags still become paragraphs and
 * "- " bullets, and only plain formatting tags survive, so nothing pasted can run code on a student page.
 */
export function lessonReadingHtml(text: string): string {
  const html = text
    .replace(/\r\n/g, "\n")
    .split(/\n\s*\n/)
    .map((chunk) => chunk.trim())
    .filter(Boolean)
    .map((chunk) => {
      if (BLOCK_START.test(chunk)) return chunk;
      const lines = chunk.split("\n");
      if (lines.every((line) => BULLET.test(line))) return `<ul>${lines.map((line) => `<li>${line.replace(BULLET, "")}</li>`).join("")}</ul>`;
      return `<p>${lines.join("<br>")}</p>`;
    })
    .join("\n");
  return sanitizeHtml(markers(html), {
    allowedTags: ["p", "br", "h3", "h4", "ul", "ol", "li", "strong", "b", "em", "i", "u", "sub", "sup", "blockquote", "hr", "a"],
    allowedAttributes: { a: ["href", "title", "target", "rel"] },
    allowedSchemes: ["http", "https", "mailto"],
    allowProtocolRelative: false,
    transformTags: {
      h1: "h3",
      h2: "h3",
      h5: "h4",
      h6: "h4",
      a: (tagName, attribs) => ({ tagName, attribs: attribs["target"] === "_blank" ? { ...attribs, rel: "noopener noreferrer" } : attribs }),
    },
  });
}
