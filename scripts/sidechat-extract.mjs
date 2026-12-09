// Pulls what a reader needs out of one saved `orca computer` result (see scripts/sidechat-read.sh):
// the screenshot (written to <png>) and the visible text from the accessibility tree (written next to it
// as .txt). The JSON shape is searched generically so a CLI version change does not break it.
//   node scripts/sidechat-extract.mjs <in.json> <out.png>
import fs from 'node:fs';

const [inFile, pngFile] = process.argv.slice(2);
let j;
try { j = JSON.parse(fs.readFileSync(inFile, 'utf8')); } catch { console.error(`${inFile}: not JSON`); process.exit(0); }
if (j.ok === false) console.error(`${inFile}: ${j.error?.code} ${j.error?.message}`);

let image = null, imagePath = null;
const texts = [];
const seen = new WeakSet();
(function walk(o, key, trail = '') {
  if (typeof o === 'string') {
    const m = o.match(/^data:image\/(png|jpeg);base64,(.+)$/s);
    if (m) image ??= Buffer.from(m[2], 'base64');
    else if (/screenshot|image/i.test(trail) && o.length > 1000 && /^[A-Za-z0-9+/=\s]+$/.test(o.slice(0, 200))) image ??= Buffer.from(o, 'base64');
    else if (/path|file|url/i.test(key || '') && /\.(png|jpe?g)$/i.test(o)) imagePath ??= o;
    else if (/^(label|name|title|value|text|description)$/i.test(key || '') && o.trim().length > 1) texts.push(o.trim());
    return;
  }
  if (!o || typeof o !== 'object' || seen.has(o)) return;
  seen.add(o);
  for (const [k, v] of Object.entries(o)) walk(v, Array.isArray(o) ? key : k, `${trail}.${k}`);
})(j);

if (image) fs.writeFileSync(pngFile, image);
else if (imagePath && fs.existsSync(imagePath)) fs.copyFileSync(imagePath, pngFile);
const uniq = [...new Set(texts)];
fs.writeFileSync(pngFile.replace(/\.png$/, '.txt'), uniq.join('\n') + '\n');
console.error(`${inFile}: ${image || imagePath ? 'screenshot' : 'no screenshot'}, ${uniq.length} text items`);
