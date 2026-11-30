// Deterministic: lists written pathway pages into public/pathways/index.json so /pathways can grey out the rest.
import { readdirSync, writeFileSync } from 'node:fs';
const done = readdirSync('public/pathways').filter((f) => f.endsWith('.html')).map((f) => f.slice(0, -5)).sort();
writeFileSync('public/pathways/index.json', JSON.stringify({ written: done }));
console.log(done.length, 'written');
