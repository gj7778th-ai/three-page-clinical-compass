// Deterministic: parses the 200-pathway catalogue guide into src/lib/pathways.ts (slug, title, system, brief).
import { readFileSync, writeFileSync } from 'node:fs';
const html = readFileSync('public/chat-guides/pathway-catalogue.html', 'utf8');
const dec = (s) => s.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&#39;|&rsquo;/g, "'").replace(/&quot;/g, '"').trim();
const out = []; let system = ''; const seen = new Set();
for (const m of html.matchAll(/<h4>(.*?)<\/h4>|<li><strong>(.*?)<\/strong>\s*[—-]?\s*(.*?)<\/li>/gs)) {
  if (m[1]) { system = dec(m[1]).replace(/^\d+\.\s*/, '').replace(/\s*\(\d+ Pathways\)/, ''); continue; }
  const title = dec(m[2]); let slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);
  while (seen.has(slug)) slug += '-2'; seen.add(slug);
  out.push({ n: out.length + 1, slug, title, system, brief: dec(m[3]) });
}
writeFileSync('src/lib/pathways.ts', `/** 200 GP decision pathways (list built by scripts/build-pathway-list.mjs; pages in public/pathways/<slug>.html by scripts/generate-guides.mjs). */\nexport type Pathway = { n: number; slug: string; title: string; system: string; brief: string };\nexport const PATHWAYS: Pathway[] = ${JSON.stringify(out, null, 0).replace(/\},\{/g, '},\n{')};\nexport const pathway = (slug: string) => PATHWAYS.find((p) => p.slug === slug);\n`);
console.log(out.length, 'pathways');
