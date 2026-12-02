const ALLOWED_TAGS = new Set(["p", "h1", "h2", "h3", "strong", "em", "br", "b", "i"]);

export function stripHtml(input = "") {
  return String(input)
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function sanitizeQuoteHtml(input = "") {
  if (!input || typeof input !== "string") return "";

  const withoutScripts = input
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, "")
    .replace(/on\w+="[^"]*"/gi, "")
    .replace(/on\w+='[^']*'/gi, "");

  return withoutScripts.replace(/<\/?([a-z0-9]+)([^>]*)>/gi, (match, tag, attrs) => {
    const name = tag.toLowerCase();
    if (!ALLOWED_TAGS.has(name)) return "";
    if (match.startsWith("</")) return `</${name}>`;
    if (name === "br") return "<br />";
    // Drop attributes for safety
    return `<${name}>`;
  });
}

export function isProbablyHtml(value = "") {
  return /<\/?[a-z][\s\S]*>/i.test(String(value || ""));
}
