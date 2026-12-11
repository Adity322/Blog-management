export const isHtml = (s: string): boolean => /<\/?[a-z][\s\S]*>/i.test(s);

export const stripHtml = (s: string): string =>
  s
    .replace(/<\/(p|h2|h3|li|blockquote|pre)>/gi, " ")
    .replace(/<br\s*\/?>/gi, " ")
    .replace(/<[^>]*>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, " ")
    .trim();

const escapeHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// Older posts were saved as plain text; turn them into paragraphs for the editor.
export const toEditorHtml = (s: string): string =>
  isHtml(s)
    ? s
    : s
        .split(/\n{2,}/)
        .map((p) => `<p>${escapeHtml(p).replace(/\n/g, "<br>")}</p>`)
        .join("");
