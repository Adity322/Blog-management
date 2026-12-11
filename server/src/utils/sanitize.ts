import sanitizeHtml from "sanitize-html";

// Whitelist of tags the rich text editor can produce. Everything else is stripped.
export const cleanHtml = (dirty: string): string =>
  sanitizeHtml(dirty, {
    allowedTags: [
      "p", "br", "strong", "em", "s", "u", "code", "pre", "blockquote",
      "h2", "h3", "ul", "ol", "li", "a", "hr",
    ],
    allowedAttributes: { a: ["href", "target", "rel"] },
    allowedSchemes: ["http", "https", "mailto"],
    transformTags: {
      a: sanitizeHtml.simpleTransform("a", { rel: "noopener noreferrer nofollow", target: "_blank" }),
    },
  });

export const textLength = (html: string): number =>
  sanitizeHtml(html, { allowedTags: [], allowedAttributes: {} }).trim().length;
