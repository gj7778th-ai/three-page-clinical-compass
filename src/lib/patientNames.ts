/**
 * Owner 9 Dec 2026: patients in exam questions get names instead of "a 45-year-old man".
 * Deterministic and display-only: the stored item (IDs, keys, options, marking) is unchanged; the
 * same seed (item ID) always gives the same names, and one person keeps one name across the
 * stem, choices, answers and explanation. Names are drawn at random-by-hash, never from the content,
 * so they cannot hint at a diagnosis. Items that already name the patient are left alone.
 */
type Sex = "m" | "f" | "u";
type Band = "child" | "adult" | "older";
const POOL: Record<Sex, Record<Band, string[]>> = {
  m: {
    child: ["Noah", "Oliver", "Leo", "Jack", "Arjun", "Kai", "Ethan", "Hamza", "Lucas", "Jayden", "Mateo", "Ryan", "Zayd", "Jarrah", "Hugo", "Felix", "Isaac", "Aiden"],
    adult: ["Liam", "James", "Daniel", "Michael", "Raj", "Ahmed", "Tom", "Wei", "Luca", "Sam", "Nathan", "Omar", "Ben", "Tuan", "Marcus", "Josh", "Dylan", "Ivan", "Hiroshi", "Tane", "Arash", "Chris", "Patrick", "Mohammed"],
    older: ["Robert", "Peter", "Graham", "John", "Barry", "Kevin", "Giuseppe", "Ian", "Stavros", "Ray", "Colin", "Geoffrey", "Ali", "Ken", "Alan", "Henry", "Bruce", "Dimitri", "Frank", "Malcolm"],
  },
  f: {
    child: ["Olivia", "Mia", "Isla", "Ava", "Zara", "Chloe", "Grace", "Priya", "Layla", "Ruby", "Matilda", "Aaliyah", "Mei", "Evie", "Kirra", "Sofia", "Harper", "Nur"],
    adult: ["Aisha", "Sarah", "Emma", "Jessica", "Mei Ling", "Fatima", "Hannah", "Priyanka", "Sophie", "Rachel", "Nadia", "Lauren", "Anh", "Kate", "Maryam", "Leilani", "Elena", "Tanya", "Rosa", "Yuki", "Bianca", "Amira", "Claire", "Naomi"],
    older: ["Margaret", "Patricia", "Dorothy", "Helen", "Joan", "Maria", "Beverley", "Elaine", "Gloria", "Shirley", "Valerie", "Irene", "Rosemary", "Carmela", "Judith", "Nora", "Edith", "Lorraine", "Mavis", "Sandra"],
  },
  u: {
    child: ["Riley", "Charlie", "Jordan", "Sasha", "Alex", "Remy", "Bailey", "Quinn"],
    adult: ["Alex", "Jordan", "Sam", "Taylor", "Morgan", "Jamie", "Casey", "Robin", "Kim", "Drew"],
    older: ["Pat", "Lee", "Terry", "Robin", "Jo", "Kim", "Leslie", "Jean"],
  },
};
const MALE = /^(man|boy|male|gentleman|father|husband|son|schoolboy|grandfather|farmer|tradesman|businessman|fisherman|labourer)$/i;
const FEMALE = /^(woman|girl|female|lady|mother|wife|daughter|schoolgirl|grandmother|primigravida|multigravida|pregnant)$/i;
const UNISEX = /^(patient|child|infant|baby|toddler|teenager|adolescent|student|person|neonate|newborn|retiree|worker|nurse|driver|athlete|footballer|runner|man\/woman)$/i;
/** Words that, right before "a 45-year-old …", mean the person is already named or it is a description. */
const BLOCK = /(?:\b(?:is|was|are|were|as|of|be|been|being|became|becomes|like|than|his|her|their|your|our|named|called|whether|to)\s+$)|(?:[A-Z][\w'’-]+(?:\s+[A-Z][\w'’-]+)?,\s*$)|(?:\(\s*$)/;
const AGE = /\b([Aa]n?) ((?:[a-z][a-z-]+ )?)(\d{1,3})[- ](year|month|week|day)s?[- ]old((?:[ -][A-Za-z\/]+){0,4})/g;
/** A field that opens with the age and no article, e.g. CBD \"patient\": \"46-year-old man attending…\". */
const LEAD = /^(\d{1,3})[- ](year|month|week|day)s?[- ]old((?:[ -][A-Za-z\/]+){0,4})/;
const BARE = /(^|[.!?:\n]\s*|\b(?:sees?|review|reviews|assess|assesses|meet|meets)\s+)([Aa]) (man|woman|boy|girl|gentleman|lady) (?=(presents|attends|comes|is brought|has|was|reports|complains|asks|calls|consults|returns|brings|requests|wants|develops|describes|notices|says|tells)\b)/g;

function hash(s: string): number { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function sexOf(words: string): Sex { for (const w of words.trim().split(/[ -]+/)) { if (MALE.test(w)) return "m"; if (FEMALE.test(w)) return "f"; if (UNISEX.test(w)) return "u"; } return "u"; }
function band(n: number, unit: string): Band { if (unit !== "year" || n < 16) return "child"; return n >= 65 ? "older" : "adult"; }

/** One naming scope: one person (same age and description) = one name; no name used twice. */
export class Namer {
  private names = new Map<string, string>(); private used = new Set<string>();
  constructor(private seed: string) {}
  pick(key: string, sex: Sex, b: Band): string {
    const hit = this.names.get(key); if (hit) return hit;
    const pool = POOL[sex][b]; let i = hash(this.seed + "|" + key) % pool.length;
    for (let k = 0; k < pool.length && this.used.has(pool[i] ?? ""); k++) i = (i + 1) % pool.length;
    const name = pool[i] ?? "Alex"; this.names.set(key, name); this.used.add(name); return name;
  }
  private key(n: string, unit: string, rest: string): [string, Sex] {
    const sex = sexOf(rest);
    return [`${n}${unit}${sex}${rest.trim().split(/[ -]+/).filter((w) => MALE.test(w) || FEMALE.test(w) || UNISEX.test(w))[0] ?? ""}`, sex];
  }
  text(s: string): string {
    let out = s.replace(AGE, (m, art: string, adj: string, n: string, unit: string, rest: string, off: number, all: string) => {
      if (BLOCK.test(all.slice(Math.max(0, off - 40), off))) return m;
      const [key, sex] = this.key(n, unit, rest);
      return `${this.pick(key, sex, band(Number(n), unit))}, ${art.toLowerCase()} ${adj}${m.slice(art.length + 1 + adj.length)}`;
    });
    out = out.replace(LEAD, (m, n: string, unit: string, rest: string) => {
      const [key, sex] = this.key(n, unit, rest);
      return `${this.pick(key, sex, band(Number(n), unit))}, ${/^(8|11|18)\b|^8\d\b/.test(n) ? "an" : "a"} ${m}`;
    });
    out = out.replace(BARE, (_m, pre: string, _a: string, noun: string) => {
      const sex = sexOf(noun); return `${pre}${this.pick(`bare${noun}`, sex, /boy|girl/i.test(noun) ? "child" : "adult")} `;
    });
    return out;
  }
}
const SKIP_KEY = /^(id|sid|title|theme|src|url|href|image|images|level|difficulty|format|kind|type|question_type|tags?|from|topic|source|sources|references?|review|aiDrafted)$|_?id$|Id$/;
const PERSON_LIST = /^(vignettes|cases|stems|items|mcq|kfp|cce|emq|osce|stamps)$/;

function walk(v: unknown, namer: Namer, seed: string, key = ""): unknown {
  if (typeof v === "string") return SKIP_KEY.test(key) ? v : namer.text(v);
  if (Array.isArray(v)) return v.map((x, i) => PERSON_LIST.test(key) && x && typeof x === "object" ? walk(x, new Namer(`${seed}#${i}`), `${seed}#${i}`) : walk(x, namer, seed, key));
  if (v && typeof v === "object") {
    const o: Record<string, unknown> = {};
    for (const [k, x] of Object.entries(v as Record<string, unknown>)) o[k] = SKIP_KEY.test(k) && typeof x !== "object" ? x : walk(x, namer, seed, k);
    return o;
  }
  return v;
}
/** Returns a copy of an exam item with every anonymous patient named; seed should be the item's stable ID. */
export function namePatients<T>(item: T, seed: string): T { return walk(item, new Namer(seed), seed) as T; }
