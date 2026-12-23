import sanitizeHtml from "sanitize-html";
import { markdownToHtml } from "./markdown";

const ALLOWED_CLASSES = [
  "prose-lead",
  "prose-link",
  "prose-code",
  "prose-figure",
  "prose-table-wrap",
  "media-frame",
];

export function cleanHtml(input: string | null | undefined): string {
  let html = input ?? "";
  if (html.trim() && !/<[a-z][\s\S]*>/i.test(html)) {
    html = markdownToHtml(html);
  }
  return sanitizeHtml(html, {
    allowedTags: [
      "p", "br", "h2", "h3", "h4", "strong", "b", "em", "i", "u", "s", "code", "pre",
      "a", "ul", "ol", "li", "blockquote", "hr", "figure", "figcaption", "img",
      "span", "div", "table", "thead", "tbody", "tr", "th", "td",
    ],
    allowedAttributes: {
      a: ["href", "target", "rel", "class"],
      img: ["src", "alt", "title", "loading", "class"],
      th: ["colspan", "rowspan"],
      td: ["colspan", "rowspan"],
      "*": ["class", "style"],
    },
    allowedStyles: {
      "*": { "text-align": [/^left$/, /^center$/, /^right$/, /^justify$/] },
    },
    allowedClasses: { "*": ALLOWED_CLASSES },
    allowedSchemes: ["http", "https", "mailto", "tel"],
    transformTags: {
      b: "strong",
      i: "em",
      strike: "s",
    },
  });
}
