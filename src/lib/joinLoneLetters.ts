/**
 * Mnemonics and lettered lists in imported chapters often arrive as a letter on one line and its meaning on the next
 * (owner, 23 Dec 2026). Display-time only: the letter is joined to the line that follows it; no word is changed and
 * the chapter file stays as it is. A letter followed by another lone letter is left alone.
 */
const LONE = "(?:<(?:strong|b)>)?\\s*([A-Z]|II|III|IV)\\s*(?:</(?:strong|b)>)?";
const SPLIT = new RegExp(`<(h[2-6]|p)(\\s[^>]*)?>\\s*${LONE}\\s*</\\1>\\s*<(h[2-6]|p)(\\s[^>]*)?>(?!\\s*${LONE}\\s*</)`, "g");
export function joinLoneLetters(html: string): string {
  return html.replace(SPLIT, (_m, _tag, _attrs, letter: string, nextTag: string, nextAttrs: string | undefined) => `<${nextTag}${nextAttrs ?? ""}><strong>${letter}</strong> – `);
}
