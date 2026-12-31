// Deterministic: owner's uploaded PESCI case (drafts/exam-studio-src/pesci/case-098.txt) → exam-bank/exam-studio/pesci/PESCI-098.json.
// Owner words kept; only citation chrome ("+2", source-site names) dropped. Exclusive create. No AI.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
const src = readFileSync('drafts/exam-studio-src/pesci/case-098.txt', 'utf8').split('\n').map((l) => l.trim()).filter(Boolean);
const NOISE = /^(\+\d+|Policy and Advisory Library|The Medical Journal of Australia|Expected candidate response:|Suggested dialogue|Suggested doctor–patient dialogue)$/;
const at = (re) => src.findIndex((l) => re.test(l));
const sec1 = src.slice(at(/^1\. Candidate instructions/) + 1, at(/^2\. Confidential/));
const patient = sec1.filter((l) => /^(You are working|Emily, a 15|She appears)/.test(l)).join(' ');
const tbl = src.slice(at(/^Information to disclose only/) + 1, at(/^3\. Examiner/)).filter((l) => !/^(Candidate enquiry|Patient response)$/.test(l));
const pairs = []; for (let i = 0; i + 1 < tbl.length; i += 2) pairs.push(`- **${tbl[i]}:** ${tbl[i + 1]}`);
const q = []; let cur = null;
for (const l of src.slice(at(/^3\. Examiner/) + 1)) {
  const m = l.match(/^Question \d+:\s*(.+)$/);
  if (m) { cur = { q: m[1], lines: [] }; q.push(cur); continue; }
  if (cur && !NOISE.test(l)) cur.lines.push(l);
}
// Candidate sees only the owner's five candidate tasks; the panel's questions sit behind the Prompt tab (concealment standard).
const ctasks = sec1.slice(sec1.indexOf('Your tasks') + 1, sec1.findIndex((l) => /^The interview panel/.test(l)));
const GROUP = [[0], [1], [4, 6], [2, 3, 5], [7]];
const pts = (ls) => ls.filter((l) => l.length <= 110 && !/[:?]$/.test(l));
const tasks = ctasks.map((ct, i) => {
  const qs = GROUP[i].map((k) => q[k]).filter(Boolean);
  return { q: ct, prompt: qs.map((x) => x.q).join(' '), material: i === 1 ? '**Patient answers when asked:**\n' + pairs.join('\n') : [],
    model: qs.map((x) => `**${x.q}**\n` + x.lines.join('\n')).join('\n\n'), points: qs.flatMap((x) => pts(x.lines).slice(0, Math.ceil(8 / qs.length))).slice(0, 8) };
});
const out = { id: 'PESCI-098', num: 98, area: 'GERIATRICS, PROFESSIONALISM AND AUSTRALIAN GENERAL PRACTICE', title: 'Adolescent health, confidentiality and ethical decision-making',
  context: 'Australian suburban general practice in Victoria.', patient,
  complaint: 'The interview panel will provide further information in response to appropriate questions.',
  tasks, fail_gate: 'Missing the most immediate clinical issue: emergency contraception following condom failure 48 hours ago.',
  summary: 'Fifteen-year-old seeking confidential contraception: mature minor assessment, HEEADSSS, safeguarding and emergency contraception after condom failure.', review: 'Owner-authored', minutes: 15 };
const p = 'exam-bank/exam-studio/pesci/PESCI-098.json';
writeFileSync(p, JSON.stringify(out)); // owner case: rebuilt deterministically from the upload
const ix = JSON.parse(readFileSync('exam-bank/exam-studio/pesci/index.json', 'utf8'));
ix.items = ix.items.filter((i) => i.id !== 'PESCI-098'); {
  ix.items.push({ id: 'PESCI-098', num: 98, area: out.area, title: out.title, tasks: tasks.length }); ix.items.sort((a, b) => a.num - b.num);
  ix.count = ix.items.length; ix.missing = ix.missing.filter((m) => m !== 'PESCI-098');
  writeFileSync('exam-bank/exam-studio/pesci/index.json', JSON.stringify(ix));
}
console.log(tasks.length, 'tasks;', tasks.map((t) => t.points.length).join(','));
