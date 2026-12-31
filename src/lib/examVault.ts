import { getExamBankUrls } from "./examVault.functions";
import { examPath, isPublicExamPath, isVaultPath } from "./examVaultPaths";
import { getStripeEnvironment } from "./stripe";

type Answer = { url: string | null; denied: boolean };
const known = new Map<string, { url: string; until: number }>();
let waiting: { path: string; done: (a: Answer) => void }[] = [];
let scheduled = false;

async function flush() {
  scheduled = false;
  const batch = waiting; waiting = [];
  const paths = [...new Set(batch.map((w) => w.path))];
  const urls: Record<string, string | null> = {};
  let denied = false;
  try {
    let environment: "sandbox" | "live" = "live";
    try { environment = getStripeEnvironment(); } catch { /* payments not set up: only roles and free access can open the bank */ }
    for (let i = 0; i < paths.length && !denied; i += 100) {
      const r = await getExamBankUrls({ data: { paths: paths.slice(i, i + 100), environment } });
      if (!r.allowed) denied = true; else Object.assign(urls, r.urls);
    }
  } catch { denied = true; /* signed out, or the request failed */ }
  const until = Date.now() + 45 * 60_000;
  for (const [path, url] of Object.entries(urls)) if (url) known.set(path, { url, until });
  for (const w of batch) w.done({ url: urls[w.path] ?? null, denied });
}

function privateAddress(path: string): Promise<Answer> {
  const hit = known.get(path);
  if (hit && hit.until > Date.now()) return Promise.resolve({ url: hit.url, denied: false });
  return new Promise((done) => {
    waiting.push({ path, done });
    if (!scheduled) { scheduled = true; setTimeout(flush, 0); }
  });
}

/** fetch() for Exam Studio files. Public counts and exhibits load directly; question files load from the private store
 *  for subscribers, the owner and editors, and answer 403 for everyone else (404 when the file does not exist). */
export async function examFetch(address: string): Promise<Response> {
  const path = examPath(address);
  if (isPublicExamPath(path)) return fetch(address);
  if (!isVaultPath(path)) return new Response(null, { status: 404 });
  const { url, denied } = await privateAddress(path);
  if (denied) return new Response(null, { status: 403 });
  if (!url) return new Response(null, { status: 404 });
  return fetch(url);
}
