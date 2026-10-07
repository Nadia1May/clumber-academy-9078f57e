import sanitizeHtml from "sanitize-html";

const escapeText = (text: string) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Preserve legacy plain-text paragraphs while accepting formatted article HTML. */
export function blogContentHtml(content: string[]): string {
  const source = content.map((part) => /<\/?[a-z][\s>]/i.test(part)
    ? part
    : part.split(/\n\s*\n/).map((paragraph) => `<p>${escapeText(paragraph).replace(/\n/g, "<br>")}</p>`).join("\n")).join("\n");
  return sanitizeHtml(source, {
    allowedTags: [...sanitizeHtml.defaults.allowedTags, "img"],
    allowedAttributes: {
      a: ["href", "title"],
      img: ["src", "alt", "title", "width", "height"],
      th: ["colspan", "rowspan", "scope"],
      td: ["colspan", "rowspan"],
    },
    allowedSchemes: ["http", "https", "mailto"],
    allowProtocolRelative: false,
  });
}

export function blogReadingMinutes(content: string[]): number {
  const text = sanitizeHtml(blogContentHtml(content), { allowedTags: [], allowedAttributes: {} });
  return Math.max(1, Math.round(text.split(/\s+/).filter(Boolean).length / 200));
}