import type { ReactNode } from "react";
import { isDrugName, CLASS_RE } from "@/lib/drugNames";

const DOSE = String.raw`\d+(?:[.,]\d+)?(?:\s?[-–\/]\s?\d+(?:[.,]\d+)?)?\s?(?:mg|g|mcg|microg|micrograms|µg|mL|ml|L|units|IU|U|mmol|%)(?:\/(?:kg|day|dose|m2|hr|h))?(?![a-zA-Z])(?:\s(?:od|bd|tds|qid|nocte|mane|daily|weekly|prn|PRN|stat|q\dh))?`;
const TOKEN = new RegExp(`(${DOSE})|([A-Za-z][A-Za-z-]{3,}[®™]?)`, "g");

function greenPass(text: string, extra: Set<string>, key: string): ReactNode[] {
  const out: ReactNode[] = [];
  let last = 0; let m: RegExpExecArray | null; TOKEN.lastIndex = 0;
  while ((m = TOKEN.exec(text))) {
    const hit = m[1] || (m[2] && (isDrugName(m[2]) || extra.has(m[2].toLowerCase())));
    if (!hit) continue;
    out.push(text.slice(last, m.index));
    out.push(<span key={key + m.index} className="font-semibold text-sec-green">{m[0]}</span>);
    last = m.index + m[0].length;
  }
  out.push(text.slice(last));
  return out;
}

/** Colours medicine names and doses green and drug classes blue; the rest of the text stays plain. */
export function GreenDrugs({ text, names = [] }: { text?: string | null | undefined; names?: string[] }) {
  if (!text) return null;
  const extra = new Set(names.map((n) => n.toLowerCase()).filter((n) => n.length > 3));
  const out: ReactNode[] = [];
  let last = 0; let m: RegExpExecArray | null; CLASS_RE.lastIndex = 0;
  while ((m = CLASS_RE.exec(text))) {
    out.push(...greenPass(text.slice(last, m.index), extra, "g" + last + "-"));
    out.push(<span key={"c" + m.index} className="font-semibold text-sec-blue">{m[0]}</span>);
    last = m.index + m[0].length;
  }
  out.push(...greenPass(text.slice(last), extra, "g" + last + "-"));
  return <>{out}</>;
}
