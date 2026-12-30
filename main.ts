import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'fs';
// CSV column count: byte scanner per brief. Quote toggles flag anywhere;
// doubled quote inside quotes is one literal; comma outside quotes splits.
const inDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
mkdirSync(outDir, { recursive: true });
const file = readdirSync(inDir).find((f) => f.endsWith('.in'));
if (!file) throw new Error('no input file');
const buf = readFileSync(inDir + '/' + file);
// Byte scan is UTF-8 safe: 0x22/0x2C/0x0A never occur inside multibyte sequences.
const counts: number[] = [];
let fields = 1;
let inQuotes = false;
let sawAny = false;
for (let i = 0; i < buf.length; i++) {
  const b = buf[i];
  sawAny = true;
  if (b === 0x0a) { counts.push(fields); fields = 1; inQuotes = false; continue; }
  if (b === 0x22) {
    if (inQuotes && buf[i + 1] === 0x22) { i++; continue; }
    inQuotes = !inQuotes;
    continue;
  }
  if (b === 0x2c && !inQuotes) fields++;
}
if (sawAny && buf[buf.length - 1] !== 0x0a) counts.push(fields);
writeFileSync(outDir + '/' + file.replace(/\.in$/, '.out'), counts.join('\n') + (counts.length ? '\n' : ''));
console.log('Counted ' + counts.length + ' lines.');
