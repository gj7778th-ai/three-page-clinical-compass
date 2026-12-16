/** Front-page course subscriptions (owner prices, AUD/year). Keyed by the hub card title; price ids are Stripe lookup keys. */
export type Course = { slug: string; title: string; priceId: string; priceAud: number };
export const COURSES: Course[] = [
  { slug: "cannabis", title: "Cannabis Medicine Course", priceId: "cannabis_course_yearly", priceAud: 300 },
  { slug: "functional", title: "Functional & Integrative Medicine Course", priceId: "functional_course_yearly", priceAud: 300 },
  { slug: "ecg", title: "ECG Course", priceId: "ecg_course_yearly", priceAud: 50 },
  { slug: "teleconsultation", title: "Teleconsultation Skills Course", priceId: "teleconsult_course_yearly", priceAud: 100 },
];
export const COURSE_PRICE_IDS = COURSES.map((c) => c.priceId);
export const courseForTitle = (t: string) => COURSES.find((c) => c.title === t);
export const courseBySlug = (s: string) => COURSES.find((c) => c.slug === s);
/** GP Atlas access must ignore course subscriptions. */
export const isAtlasPrice = (priceId: string) => !COURSE_PRICE_IDS.includes(priceId);
