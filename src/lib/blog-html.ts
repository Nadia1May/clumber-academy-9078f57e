import sanitizeHtml from "sanitize-html";
import { pictureLayoutClasses } from "@/lib/picture-layout";

const escapeText = (text: string) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Preserve legacy plain-text paragraphs while accepting formatted article HTML. */
export function blogContentHtml(content: string[]): string {
  const source = content.map((part) => /<\/?[a-z][a-z0-9]*(\s[^>]*)?\/?>/i.test(part)
    ? part
    : part.split(/\n\s*\n/).map((paragraph) => `<p>${escapeText(paragraph).replace(/\n/g, "<br>")}</p>`).join("\n")).join("\n");
  return sanitizeHtml(source, {
    allowedTags: [...sanitizeHtml.defaults.allowedTags, "img"],
    allowedAttributes: {
      a: ["href", "title", "target", "rel"],
      img: ["src", "alt", "title", "width", "height", "class"],
      th: ["colspan", "rowspan", "scope"],
      td: ["colspan", "rowspan"],
    },
    allowedClasses: { img: pictureLayoutClasses },
    allowedSchemes: ["http", "https", "mailto"],
    allowedSchemesByTag: { img: ["http", "https", "data"] },
    allowProtocolRelative: false,
    transformTags: {
      a: (tagName, attribs) => {
        if (attribs["target"] === "_blank") return { tagName, attribs: { ...attribs, target: "_blank", rel: "noopener noreferrer" } };
        const { target: _t, ...rest } = attribs;
        return { tagName, attribs: rest };
      },
    },
  });
}

export function blogReadingMinutes(content: string[]): number {
  const text = sanitizeHtml(blogContentHtml(content), { allowedTags: [], allowedAttributes: {} });
  return Math.max(1, Math.round(text.split(/\s+/).filter(Boolean).length / 200));
}