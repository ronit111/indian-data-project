// Fails when text readers see breaks a rule in BRAND.md or DESIGN.md that a script can spot.
// Run: node scripts/check-copy.mjs (part of npm run lint)
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const RULES = [
  [/this is the punchline|let the \w+ (land|sink)|annotated below|links to the .+ topics?|the treemap shows|the chart (above|below) shows/i, 'a note to the author, not to the reader'],
  [/\}\s?(K|M|B|L|L Cr|Bn)`/, 'write lakh and crore in full (formatCount, formatLakhCroreShort)'],
  [/unit="(K|M|B|L|L Cr)"/, 'write lakh and crore in full'],
  [/[`'"> ]Rs\.? ?(\$\{|\d)/, 'use ₹'],
  [/doom loop|geography is destiny/i, 'argues instead of showing'],
];

const files = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? files(join(dir, e.name)) : /\.tsx?$/.test(e.name) ? [join(dir, e.name)] : []));
let found = 0;
for (const file of files('src')) {
  readFileSync(file, 'utf8').split('\n').forEach((line, i) => {
    if (/^\s*(\/\/|\*|\/\*)/.test(line)) return;
    // Drop trailing comments: they are for us
    const text = line.replace(/\s\/\/ .*$/, '');
    for (const [rule, why] of RULES) if (rule.test(text)) { found++; console.error(`${file}:${i + 1}  ${why}\n    ${text.trim().slice(0, 140)}`); }
  });
}
if (found) { console.error(`\n${found} line${found > 1 ? 's' : ''} to fix`); process.exit(1); }
console.log('Copy check passed');
