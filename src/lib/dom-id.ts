/** DOM id of ASCII letters, digits and hyphens. Listing ids may contain ":" and "ã". */
export function asciiDomId(prefix: string, raw: string) {
  const slug = raw
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return `${prefix}-${slug || "item"}`;
}
