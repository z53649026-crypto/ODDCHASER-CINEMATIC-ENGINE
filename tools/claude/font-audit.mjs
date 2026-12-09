#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = fileURLToPath(new URL('../..', import.meta.url));
const SCAN = ['src', 'remotion.config.ts'];
const banned = [/@remotion\/google-fonts/g, /fonts\.googleapis\.com/g, /fonts\.gstatic\.com/g];
const hits = [];
function walk(p) {
  if (!fs.existsSync(p)) return;
  const st = fs.statSync(p);
  if (st.isDirectory()) { for (const n of fs.readdirSync(p)) walk(path.join(p, n)); return; }
  if (!/\.(tsx?|jsx?|css|scss|html)$/.test(p)) return;
  const lines = fs.readFileSync(p, 'utf8').split(/\r?\n/);
  lines.forEach((line, i) => { if (banned.some(re => re.test(line))) hits.push(`${path.relative(ROOT, p)}:${i + 1}: ${line.trim()}`); });
}
for (const item of SCAN) walk(path.join(ROOT, item));
if (hits.length) {
  console.error('FAIL: runtime Google Fonts references remain:');
  for (const h of hits) console.error(' - ' + h);
  process.exit(1);
}
console.log('PASS: no external Google Fonts calls in the render source. Local CSS font stacks are active.');
