// Deterministic citation parsing for presentation sheet references: source, year, publisher home page and currency flags.
export const REVIEW_INTERVAL_YEARS = 2;
export const STALE_YEARS = 5;

export type CitationFlag = "no-year" | "check-year" | "may-be-superseded";
export type Citation = { text: string; year: number | null; publisher: string | null; url: string | null; flag: CitationFlag | null };

/** Publisher keyword → home page. Only top-level pages, never guessed deep links. */
const PUBLISHERS: [RegExp, string, string][] = [
  [/\bRACGP\b|Red Book|Royal Australian College of General Practitioners/i, "RACGP", "https://www.racgp.org.au/"],
  [/\b(AFP|AJGP)\b|Australian Family Physician|Australian Journal of General Practice/i, "AJGP", "https://www1.racgp.org.au/ajgp"],
  [/Therapeutic Guidelines|\bTG\b|eTG/i, "Therapeutic Guidelines", "https://www.tg.org.au/"],
  [/\bAMH\b|Australian Medicines Handbook/i, "Australian Medicines Handbook", "https://amhonline.amh.net.au/"],
  [/Immunisation Handbook/i, "Australian Immunisation Handbook", "https://immunisationhandbook.health.gov.au/"],
  [/\bPBS\b/i, "PBS", "https://www.pbs.gov.au/"],
  [/\bMBS\b/i, "MBS Online", "https://www.mbsonline.gov.au/"],
  [/\bACRRM\b/i, "ACRRM", "https://www.acrrm.org.au/"],
  [/\bNHMRC\b/i, "NHMRC", "https://www.nhmrc.gov.au/"],
  [/Heart Foundation/i, "Heart Foundation", "https://www.heartfoundation.org.au/"],
  [/Cancer Council/i, "Cancer Council", "https://www.cancer.org.au/"],
  [/Healthdirect/i, "Healthdirect", "https://www.healthdirect.gov.au/"],
  [/\bNICE\b/i, "NICE", "https://www.nice.org.uk/"],
  [/\bSIGN\b/, "SIGN", "https://www.sign.ac.uk/"],
  [/\bBMJ\b/i, "BMJ", "https://www.bmj.com/"],
  [/\bCFPC\b|Canadian Family Physician/i, "CFPC", "https://www.cfpc.ca/"],
  [/\bCMAJ\b/i, "CMAJ", "https://www.cmaj.ca/"],
  [/\bWHO\b|World Health Organization/i, "WHO", "https://www.who.int/"],
  [/\bGINA\b/, "GINA", "https://ginasthma.org/"],
  [/\bGOLD\b/, "GOLD", "https://goldcopd.org/"],
  [/\bKDIGO\b/i, "KDIGO", "https://kdigo.org/"],
  [/\bESC\b|European Society of Cardiology/i, "ESC", "https://www.escardio.org/"],
  [/Geeky Medics/i, "Geeky Medics", "https://geekymedics.com/"],
  [/FPnotebook|Family Practice Notebook/i, "Family Practice Notebook", "https://fpnotebook.com/"],
];

export function parseCitation(text: string, now = new Date()): Citation {
  const years = [...text.matchAll(/\b(1[89]\d\d|20\d\d)\b/g)].map((m) => Number(m[1]));
  const year = years.length ? Math.max(...years) : null;
  const hit = PUBLISHERS.find(([re]) => re.test(text));
  const thisYear = now.getFullYear();
  const flag: CitationFlag | null = year == null ? "no-year" : year > thisYear ? "check-year" : thisYear - year > STALE_YEARS ? "may-be-superseded" : null;
  return { text, year, publisher: hit?.[1] ?? null, url: text.match(/https:\/\/[^\s<>]+/)?.[0] ?? hit?.[2] ?? null, flag };
}

export const FLAG_LABEL: Record<CitationFlag, string> = { "no-year": "No year given", "check-year": "Check year", "may-be-superseded": "May be superseded" };

export function nextReviewDue(reviewedAt: string | Date, years = REVIEW_INTERVAL_YEARS): Date {
  const d = new Date(reviewedAt); d.setFullYear(d.getFullYear() + years); return d;
}

export type ReviewState = "not-reviewed" | "current" | "overdue";
export function reviewState(reviewedAt: string | null | undefined, now = new Date()): ReviewState {
  if (!reviewedAt) return "not-reviewed";
  return nextReviewDue(reviewedAt) < now ? "overdue" : "current";
}
