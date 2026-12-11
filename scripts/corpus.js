// Counts how often students mention each answer, in the downloaded Reddit corpus and captured social posts,
// and finds frequently used names that are not in the bank yet.
//
//   node scripts/corpus.js count [--since 2023-01-01] [--write-db]
//   node scripts/corpus.js discover [--since 2023-01-01] [--top 400]
//
// Reads  research/data/reddit/<sub>/{posts,comments}.jsonl   (scripts/reddit-download.js)
//        research/data/social/<platform>.jsonl               (scripts/social-capture.js)
// count    writes research/data/corpus-counts.json and research/corpus-report.md.
//          --write-db sets prevalence.reddit / prevalence.social on research-db answers (recent window)
//          and adds one evidence link per answer, so `research-db.js report` and the pipeline use them.
// discover writes research/corpus-candidates.md: capitalised names and course numbers students use
//          that match no answer anywhere in the bank or research db, each with the prompt its context
//          points to.
// packets  [--platform instagram] [--captured-since 2026-12-11] [--size 60]
//          writes research/data/packets/: prompts.md (every prompt with its answers) and batch-NN.md, the
//          captured social posts one by one with their account, date and the known answers each mentions,
//          grouped by prompt. A reader (a person or a research agent) uses the account and the
//          surrounding text to say which prompt each new name answers. Local only: gitignored.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { TIER_ORDER, norm } from '../logic.js';
import { loadDb, finalTier } from './research-db.js';
import { aliasSpecs, scanDocs, decideMode, docUrl, tokensWithStarts, tokens, contextLinks, headWord } from './corpus-lib.js';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const DATA = path.join(ROOT, 'research', 'data');
const args = process.argv.slice(2);
const cmd = args[0];
const opt = (name, dflt) => (args.includes(name) ? args[args.indexOf(name) + 1] : dflt);
const today = new Date().toISOString().slice(0, 10);

// ---------- corpus ----------
function readJsonl(file) {
  if (!fs.existsSync(file)) return [];
  return fs.readFileSync(file, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l));
}
const gone = (s) => !s || s === '[deleted]' || s === '[removed]';

function loadCorpus() {
  const docs = [];
  const redditDir = path.join(DATA, 'reddit');
  for (const sub of fs.existsSync(redditDir) ? fs.readdirSync(redditDir) : []) {
    for (const p of readJsonl(path.join(redditDir, sub, 'posts.jsonl'))) {
      const text = [p.title, gone(p.selftext) ? '' : p.selftext].filter(Boolean).join('\n');
      if (text) docs.push({ source: `reddit:r/${sub}`, kind: 'post', sub, id: p.id, t: p.created_utc, text });
    }
    for (const c of readJsonl(path.join(redditDir, sub, 'comments.jsonl'))) {
      if (!gone(c.body)) docs.push({ source: `reddit:r/${sub}`, kind: 'comment', sub, id: c.id, link_id: c.link_id, t: c.created_utc, text: c.body });
    }
  }
  const socialDir = path.join(DATA, 'social');
  for (const f of fs.existsSync(socialDir) ? fs.readdirSync(socialDir).filter((x) => x.endsWith('.jsonl')) : []) {
    for (const s of readJsonl(path.join(socialDir, f))) {
      const t = s.postedAt ? Math.floor(Date.parse(s.postedAt) / 1000) : Math.floor(Date.parse(s.capturedAt) / 1000);
      docs.push({ source: `${s.platform}:${s.source}`, kind: 'social', id: s.id, url: s.url, t, text: s.text, capturedAt: s.capturedAt, postedAt: s.postedAt });
    }
  }
  return docs;
}
const platformOf = (doc) => (doc.source.startsWith('reddit:') ? 'reddit' : 'social');

// ---------- the bank ----------
// Every answer in prompts.js (live) and in research/db (researched), with all its names.
async function loadBank() {
  const { default: live } = await import(`../prompts.js?${Date.now()}`);
  const out = [];
  for (const p of live) {
    const answers = TIER_ORDER.flatMap((tier) => [].concat(p[tier] ?? []).map((a) => {
      const names = a.split('|');
      return { answer: names[0], names, tier };
    }));
    out.push({ kind: 'live', key: p.q, q: p.q, pgh: !!p.pgh, answers });
  }
  for (const { file, data } of loadDb()) {
    for (const p of data.prompts) {
      if (p.status === 'rejected') continue;
      out.push({
        kind: 'research', key: p.id, q: p.q, file, data, status: p.status,
        answers: p.answers.map((a) => ({ answer: a.canonical, names: [a.canonical, ...(a.aliases || [])], tier: finalTier(a), ref: a })),
      });
    }
  }
  return out;
}

// ---------- count ----------
function count(docs, bank, since) {
  // One shared index of every distinct alias spec across the bank.
  const index = new Map();
  const specOf = new Map(); // `${key}\u0000${orig}\u0000${mode}` -> spec, so one alias text is scanned once
  // An alias that names two different answers anywhere in the bank ("Tepper": David Tepper and the Tepper
  // building; "Mellon": Andrew Mellon and Mellon Bank) cannot be attributed, so it is not counted for either.
  const owners = new Map();
  for (const p of bank) for (const a of p.answers) for (const name of a.names) {
    const k = norm(name);
    if (!owners.has(k)) owners.set(k, new Set());
    owners.get(k).add(norm(a.answer));
  }
  for (const p of bank) for (const a of p.answers) {
    a.specs = [];
    a.shared = a.names.filter((n) => owners.get(norm(n)).size > 1 && norm(n) !== norm(a.answer));
    for (const name of a.names) for (const s of a.shared.includes(name) ? [] : aliasSpecs(name)) {
      const id = `${s.key}\u0000${s.orig}\u0000${s.mode}`;
      let spec = specOf.get(id);
      if (!spec) {
        spec = { ...s, docs: [], capDocs: [], total: 0, capMid: 0, lastDoc: -1, lastCap: -1, pos: new Map(), capPos: new Map() };
        specOf.set(id, spec);
        if (!index.has(s.key)) index.set(s.key, []);
        index.get(s.key).push(spec);
      }
      a.specs.push({ name, spec });
    }
  }
  const push = (m, d, i) => { if (!m.has(d)) m.set(d, []); m.get(d).push(i); };
  scanDocs(docs, index, (spec, d, capMid, i) => {
    spec.total++;
    push(spec.pos, d, i);
    if (capMid) push(spec.capPos, d, i);
    if (capMid) spec.capMid++;
    if (spec.lastDoc !== d) { spec.docs.push(d); spec.lastDoc = d; }
    if (capMid && spec.lastCap !== d) { spec.capDocs.push(d); spec.lastCap = d; }
  });
  for (const spec of specOf.values()) spec.final = decideMode(spec, spec.total, spec.capMid);

  const recent = (d) => docs[d].t >= since;
  for (const p of bank) for (const a of p.answers) {
    const all = new Set();
    a.byAlias = {};
    a.pos = new Map(); // doc -> token positions of this answer, for contextLinks
    for (const { name, spec } of a.specs) {
      const ds = spec.final === 'cap' ? spec.capDocs : spec.docs;
      for (const d of ds) all.add(d);
      for (const [d, ps] of spec.final === 'cap' ? spec.capPos : spec.pos) a.pos.set(d, [...(a.pos.get(d) || []), ...ps]);
      const n = ds.filter(recent).length;
      if (!a.byAlias[name] || a.byAlias[name].recent < n) a.byAlias[name] = { recent: n, mode: spec.final };
    }
    const ids = [...all];
    const rec = ids.filter(recent);
    a.all = ids.length;
    a.recent = rec.length;
    a.reddit = rec.filter((d) => platformOf(docs[d]) === 'reddit').length;
    a.social = rec.filter((d) => platformOf(docs[d]) === 'social').length;
    a.docIds = ids;
    a.examples = rec.sort((x, y) => docs[y].t - docs[x].t).slice(0, 2).map((d) => docUrl(docs[d]));
    delete a.specs;
  }
}

const TIER_RANK = Object.fromEntries(TIER_ORDER.map((t, i) => [t, i]));
const HIGH = new Set(['grad', 'tenured', 'scotty']);

// Flags for one prompt: deep-tier answers students mention a lot, and Freshman answers they barely mention.
function flagsFor(p) {
  const counts = p.answers.map((a) => a.recent).sort((x, y) => y - x);
  const top = counts[Math.max(0, Math.floor(counts.length * 0.2) - 1)] ?? 0;
  const median = counts[Math.floor(counts.length / 2)] ?? 0;
  const out = new Map();
  for (const a of p.answers) {
    let why = null;
    if (HIGH.has(a.tier) && a.recent >= Math.max(top, 5)) why = `common, but tiered ${a.tier}`;
    else if (a.tier === 'freshman' && a.recent <= median && median > 0) why = 'tiered Freshman, but rarely mentioned';
    if (!why) continue;
    const loose = looseAlias(a);
    out.set(a, loose ? `${why}; mostly via the one-word alias "${loose}", check it means this` : why);
  }
  return out;
}

// The one-word alias (not the answer's own name) behind most of an answer's mentions, if there is one.
// "Electrical" for Electrical Committee or "Retake" for Course repeat: the count may be about something else.
function looseAlias(a) {
  const [name, info] = Object.entries(a.byAlias).sort((x, y) => y[1].recent - x[1].recent)[0] ?? [];
  if (!name || norm(name) === norm(a.answer) || /\s/.test(name.trim()) || /\d/.test(name)) return null;
  return info.recent / Math.max(1, a.recent) > 0.6 ? name : null;
}

function writeCount(docs, bank, since, writeDb) {
  const sinceDate = new Date(since * 1000).toISOString().slice(0, 10);
  const span = (ds) => {
    let lo = Infinity, hi = -Infinity;
    for (const d of ds) { if (d.t < lo) lo = d.t; if (d.t > hi) hi = d.t; }
    return ds.length ? [lo, hi].map((x) => new Date(x * 1000).toISOString().slice(0, 10)) : [];
  };
  const bySource = {};
  for (const d of docs) (bySource[d.source] ??= []).push(d);
  const corpus = Object.fromEntries(Object.entries(bySource).map(([s, ds]) => [s, { docs: ds.length, range: span(ds) }]));

  // One line per prompt; only answers with mentions, and only the aliases that matched, to keep it small.
  const head = { generatedAt: today, since: sinceDate, corpus,
    note: 'Answers with no mentions are omitted. recent = distinct posts/comments since `since` mentioning any alias; all = all time. Alias modes: ci any case, cs capitals only (acronyms), cap capitalised mid-sentence only (common English words). notCounted = aliases shared with another answer.' };
  const promptLines = bank.map((p) => JSON.stringify({
    kind: p.kind, key: p.key, q: p.q,
    answers: p.answers.filter((a) => a.all).map((a) => ({
      answer: a.answer, tier: a.tier, recent: a.recent, all: a.all, reddit: a.reddit, social: a.social,
      aliases: Object.fromEntries(Object.entries(a.byAlias).filter(([, v]) => v.recent).map(([k, v]) => [k, v.mode === 'ci' ? v.recent : `${v.recent} (${v.mode})`])),
      notCounted: a.shared.length ? a.shared : undefined, example: a.examples[0],
    })),
  }));
  fs.writeFileSync(path.join(DATA, 'corpus-counts.json'), `{"meta":${JSON.stringify(head)},\n"prompts":[\n${promptLines.join(',\n')}\n]}\n`);

  // Report: live prompts only, the ones players see.
  const live = bank.filter((p) => p.kind === 'live');
  const lines = [
    '# Corpus report: how often students mention each live answer',
    '',
    `Generated ${today} by \`node scripts/corpus.js count\`. Counts are distinct posts and comments since **${sinceDate}** that mention the answer or one of its aliases.`,
    '',
    'Corpus:',
    ...Object.entries(corpus).map(([s, c]) => `- ${s}: ${c.docs.toLocaleString('en-US')} docs (${c.range.join(' to ')})`),
    '',
    'Flags: **common, but tiered Grad/Tenured/Scotty** means the answer is in the top 20% of mentions for its prompt (and 5+ mentions), so it probably scores too high. **Tiered Freshman, but rarely mentioned** means it is at or below the prompt\'s median. A mention count is a proxy: Reddit over-represents CS, housing and admissions talk, and a word can be popular for reasons unrelated to the prompt. `cap` after an alias means it is an ordinary English word, so only capitalised mid-sentence uses were counted.',
    '',
  ];
  const allFlags = [];
  for (const p of live) for (const [a, why] of flagsFor(p)) allFlags.push({ p, a, why });
  lines.push(`## ${allFlags.length} flags`, '', '| Prompt | Answer | Tier | Mentions | Flag |', '|---|---|---|---|---|');
  for (const { p, a, why } of allFlags.sort((x, y) => y.a.recent - x.a.recent)) lines.push(`| ${p.q} | ${a.answer} | ${a.tier} | ${a.recent} | ${why} |`);
  const zero = live.reduce((n, p) => n + p.answers.filter((a) => !a.recent).length, 0);
  const total = live.reduce((n, p) => n + p.answers.length, 0);
  lines.push('', `${zero} of ${total} live answers have no mentions since ${sinceDate}.`, '', '## Every live prompt', '');
  for (const p of live) {
    const flags = flagsFor(p);
    lines.push(`### ${p.q}${p.pgh ? ' (Pittsburgh)' : ''}`, '', '| Answer | Tier | Since ' + sinceDate + ' | All time | Top alias | Flag |', '|---|---|---|---|---|---|');
    for (const a of [...p.answers].sort((x, y) => y.recent - x.recent || TIER_RANK[x.tier] - TIER_RANK[y.tier])) {
      const [alias, info] = Object.entries(a.byAlias).sort((x, y) => y[1].recent - x[1].recent)[0] ?? ['', {}];
      lines.push(`| ${a.answer} | ${a.tier} | ${a.recent} | ${a.all} | ${info.recent ? `${alias} (${info.recent}${info.mode === 'cap' ? ', cap' : ''})` : ''} | ${flags.get(a) ?? ''} |`);
    }
    lines.push('');
  }
  fs.writeFileSync(path.join(ROOT, 'research', 'corpus-report.md'), lines.join('\n'));
  console.log(`corpus: ${docs.length.toLocaleString('en-US')} docs; ${allFlags.length} flags on live prompts; ${zero}/${total} live answers unmentioned since ${sinceDate}`);
  console.log('wrote research/data/corpus-counts.json and research/corpus-report.md');

  if (!writeDb) return;
  const touched = new Set();
  for (const p of bank.filter((x) => x.kind === 'research')) {
    for (const a of p.answers) {
      const r = a.ref;
      r.prevalence ??= {};
      r.prevalence.reddit = a.reddit;
      r.prevalence.social = Math.max(Number(r.prevalence.social) || 0, a.social);
      r.evidence = (r.evidence || []).filter((e) => !String(e.note || '').startsWith('corpus count'));
      if (a.examples.length) r.evidence.push({ url: a.examples[0], type: 'reddit', date: today, note: `corpus count: ${a.reddit} Reddit and ${a.social} social mentions since ${sinceDate}` });
    }
    touched.add(p.file);
  }
  // The refs above are live objects inside each file's loaded data, so writing that data saves them.
  for (const file of touched) fs.writeFileSync(file, JSON.stringify(bank.find((x) => x.file === file).data, null, 2) + '\n');
  console.log(`wrote Reddit/social counts into ${touched.size} research-db files`);
}

// ---------- discover ----------
const EDGE = new Set(('a also an and any are as at be but by can do does for from has have hi hello hey how however i if in is it its just my no not of ' +
  'on or so that the there these they this to was we what when where which who why will with yes you your').split(' '));
// Not names at all: month abbreviations, Reddit bots, and pasted IDs.
const NOISE = (text) => /^(Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)$/.test(text) || /bot$|^MyReminders$|^Watchful1$/i.test(text)
  || (/\d/.test(text) && /[A-Za-z]/.test(text) && text.replace(/\s/g, '').length >= 12);
const SKIP = new Set(('i im ive id ill ok okay edit tldr lol lmao yes no yeah hi hey thanks thank pm am us usa uk ' +
  'monday tuesday wednesday thursday friday saturday sunday january february march april may june july august ' +
  'september october november december christmas thanksgiving google reddit youtube discord instagram tiktok ' +
  'chatgpt gpt ai covid english american chinese indian america china india canada europe nyc').split(' '));

function discover(docs, bank, since, top) {
  const known = new Set();
  const knownPhrases = []; // multi-word names, spaced and lower case, to drop pieces of them ("Squirrel" of "Squirrel Hill")
  for (const p of bank) for (const a of p.answers) for (const n of a.names) {
    known.add(norm(n));
    const words = n.toLowerCase().split(/[^a-z0-9+#]+/).filter(Boolean);
    if (words.length > 1) knownPhrases.push(` ${words.join(' ')} `);
  }
  const partOfKnown = (text) => {
    const needle = ` ${text.toLowerCase().split(/[^a-z0-9+#]+/).filter(Boolean).join(' ')} `;
    return knownPhrases.some((p) => p.includes(needle));
  };
  const grams = new Map(); // norm -> { shown: Map(text -> n), docs: Set, mid: n, total: n }
  const lowerUses = new Map(); // single word -> uses written in lower case ("science", "student")
  const add = (text, d, mid, i) => {
    const k = norm(text);
    if (k.length < 3 || known.has(k) || SKIP.has(k)) return;
    let g = grams.get(k);
    if (!g) grams.set(k, (g = { shown: new Map(), docs: new Set(), mid: 0, total: 0, pos: [], social: new Set() }));
    g.pos.push([d, i]);
    if (platformOf(docs[d]) === 'social') g.social.add(d);
    g.shown.set(text, (g.shown.get(text) || 0) + 1);
    g.docs.add(d);
    g.total++;
    if (mid) g.mid++;
  };
  docs.forEach((doc, d) => {
    if (doc.t < since) return;
    for (const m of doc.text.matchAll(/(?<![\d,.$])\b(\d{2})-(\d{3})\b(?![\d,])/g)) add(`${m[1]}-${m[2]}`, d, true, tokens(doc.text.slice(0, m.index)).length); // course numbers, written with a dash
    const { toks, starts } = tokensWithStarts(doc.text);
    const cap = toks.map((t) => /^[A-Z][A-Za-z0-9+#]*$/.test(t) && !/^[A-Z]$/.test(t));
    for (let i = 0; i < toks.length; i++) {
      if (/^[a-z]/.test(toks[i])) lowerUses.set(toks[i], (lowerUses.get(toks[i]) || 0) + 1);
      if (!cap[i]) continue;
      let text = '';
      for (let n = 1; n <= 4 && i + n <= toks.length && cap[i + n - 1]; n++) {
        text = n === 1 ? toks[i] : `${text} ${toks[i + n - 1]}`;
        add(text, d, !starts[i], i);
      }
    }
  });
  const rows = [...grams.entries()]
    // Five posts or comments, or three when at least two are captured social posts (far fewer of those).
    .filter(([, g]) => (g.docs.size >= 5 || (g.docs.size >= 3 && g.social.size >= 2)) && g.mid / g.total >= 0.5)
    // A single word students mostly write in lower case is ordinary vocabulary, not a name.
    .filter(([k, g]) => /\s/.test([...g.shown.keys()][0]) || (lowerUses.get(k) || 0) < g.total)
    .map(([k, g]) => ({ k, text: [...g.shown.entries()].sort((a, b) => b[1] - a[1])[0][0], n: g.docs.size, docs: g.docs, pos: g.pos, example: docUrl(docs[[...g.docs].at(-1)]) }))
    .filter((r) => !partOfKnown(r.text) && !NOISE(r.text))
    // "CMU Hi", "Architecture As": a phrase that starts or ends on a function word is a sentence fragment.
    .filter((r) => !r.text.includes(' ') || !EDGE.has(r.text.split(' ')[0].toLowerCase()) && !EDGE.has(r.text.split(' ').at(-1).toLowerCase()))
    .sort((a, b) => b.n - a.n || b.k.length - a.k.length);
  // A phrase almost always seen inside a longer one ("Tattler" inside "SoArch Tattler") is listed once, as the longer.
  const kept = [];
  for (const r of rows) {
    if (kept.some((x) => x.k.includes(r.k) && x.n >= 0.8 * r.n)) continue;
    kept.push(r);
    if (kept.length >= top) break;
  }
  rows.length = 0;
  rows.push(...kept);

  // Which prompt is each term an answer to? Read it from context (corpus-lib contextLinks): the answers
  // next to it in the same list or sentence, the answers elsewhere in the same post, the accounts that use it
  // (a term on @cmubuggy is probably about Buggy), and its head word ("... Hall" like the building answers).
  count(docs, bank, 0);
  const seenQ = new Set();
  const prompts = bank.filter((p) => (p.kind === 'live' || !seenQ.has(p.q)) && seenQ.add(p.q));
  const promptPos = prompts.map(() => new Map()); // pi -> doc -> [{ pos, answer }]
  const promptDocs = prompts.map(() => 0);
  prompts.forEach((p, pi) => {
    for (const a of p.answers) for (const [d, ps] of a.pos) {
      if (!promptPos[pi].has(d)) promptPos[pi].set(d, []);
      for (const pos of ps) promptPos[pi].get(d).push({ pos, answer: a.answer });
    }
    promptDocs[pi] = promptPos[pi].size;
  });
  // Account affinity: for each social account with 10+ captured posts, how much more often than the corpus
  // its posts mention each prompt's answers.
  const accountOf = (d) => (platformOf(docs[d]) === 'social' ? docs[d].source : null);
  const acctDocs = new Map();
  docs.forEach((_, d) => { const a = accountOf(d); if (a) acctDocs.set(a, (acctDocs.get(a) || 0) + 1); });
  const affinity = new Map();
  prompts.forEach((_, pi) => {
    const per = new Map();
    for (const d of promptPos[pi].keys()) { const a = accountOf(d); if (a) per.set(a, (per.get(a) || 0) + 1); }
    for (const [a, n] of per) {
      if (acctDocs.get(a) < 10 || n < 2) continue;
      if (!affinity.has(a)) affinity.set(a, new Map());
      affinity.get(a).set(pi, (n / acctDocs.get(a)) / (promptDocs[pi] / docs.length));
    }
  });
  const heads = prompts.map((p) => {
    const m = new Map();
    for (const a of p.answers) { const h = headWord(a.answer); if (h) m.set(h, (m.get(h) || 0) + 1); }
    return m;
  });
  const answerDocs = new Map();
  for (const p of prompts) for (const a of p.answers) answerDocs.set(a.answer, Math.max(answerDocs.get(a.answer) || 0, a.pos.size));
  for (const r of rows) {
    r.links = contextLinks({ answerDocs, termPos: r.pos, promptPos, nDocs: docs.length, promptDocs, accountOf, affinity, heads, termHead: headWord(r.text) })
      .map((l) => ({ ...l, p: prompts[l.pi], answers: (l.near.length ? l.near : l.seenWith).slice(0, 3) }));
  }
  const why = (l) => [
    l.nearDocs ? `next to ${l.near.slice(0, 3).join(', ')} in ${l.nearDocs} post${l.nearDocs > 1 ? 's' : ''}` : l.coDocs ? `same post as ${l.seenWith.slice(0, 2).join(', ')} (${l.coDocs})` : '',
    l.accounts.length ? `used by ${l.accounts.slice(0, 2).map((a) => a.replace(/^[a-z]+:/, '')).join(', ')}` : '',
    l.head ? `ends in "${l.head}" like ${l.headN} answers` : '',
  ].filter(Boolean).join('; ');
  const lines = [
    '# Corpus candidates: names students use that the bank does not have',
    '',
    `Generated ${today} by \`node scripts/corpus.js discover\`, from docs since ${new Date(since * 1000).toISOString().slice(0, 10)}. Capitalised phrases (mostly mid-sentence, so not just sentence starts) and course numbers that match no answer or alias in \`prompts.js\` or \`research/db\`, by number of posts and comments using them. Most rows are noise or general vocabulary; the useful ones are nicknames, places, events and courses to verify and add (see the mellion-research skill).`,
    '',
    '"Likely prompt" is the prompt the term most probably answers, read from its context: answers of that prompt within a few words of it (same list or sentence), answers elsewhere in the same post, the social accounts that use it (an account that mostly posts about Buggy), and a shared head word ("... Hall"). The reasons follow each prompt. (live) means a prompt in the game; otherwise a researched one. No link means nothing in the bank keeps it company: possibly a new prompt.',
    '',
    '| # | Term | Mentions | Likely prompt (why) | Example |',
    '|---|---|---|---|---|',
    ...rows.map((r, i) => `| ${i + 1} | ${r.text} | ${r.n} | ${r.links.map((l) => `${l.p.q}${l.p.kind === 'live' ? ' (live)' : ''}: ${why(l)}`).join('<br>')} | ${r.example} |`),
  ];
  fs.writeFileSync(path.join(ROOT, 'research', 'corpus-candidates.md'), lines.join('\n') + '\n');
  // Machine-readable copy with short quotes, for research agents. Local only (raw text): gitignored.
  const quote = (d, text) => {
    const t = docs[d].text.replace(/\s+/g, ' ');
    const i = t.toLowerCase().indexOf(text.toLowerCase());
    return i < 0 ? null : t.slice(Math.max(0, i - 90), i + text.length + 90);
  };
  fs.writeFileSync(path.join(DATA, 'corpus-candidates.json'), JSON.stringify(rows.map((r) => {
    const ds = [...r.docs].sort((a, b) => docs[b].t - docs[a].t);
    const sources = [...new Set(ds.map((d) => docs[d].source))];
    return { term: r.text, mentions: r.n, sources, links: r.links.map((l) => ({ prompt: l.p.q, kind: l.p.kind, score: Math.round(l.score * 10) / 10, why: why(l), near: l.near.slice(0, 5), seenWith: l.seenWith.slice(0, 5), accounts: l.accounts, head: l.head, lift: Math.round(l.lift) })),
      quotes: ds.slice(0, 4).map((d) => ({ url: docUrl(docs[d]), date: new Date(docs[d].t * 1000).toISOString().slice(0, 10), text: quote(d, r.text) })).filter((q) => q.text) };
  }), null, 1));
  console.log(`wrote ${rows.length} candidates to research/corpus-candidates.md`);
}

// ---------- packets ----------
function packets(docs, bank) {
  const platform = opt('--platform', null);
  const capturedSince = opt('--captured-since', '');
  const size = Number(opt('--size', 60));
  count(docs, bank, 0);
  const seenQ = new Set();
  const prompts = bank.filter((p) => (p.kind === 'live' || !seenQ.has(p.q)) && seenQ.add(p.q));
  const inDoc = new Map(); // doc -> Map(prompt q -> Set(answer))
  for (const p of prompts) for (const a of p.answers) for (const d of a.pos.keys()) {
    if (!inDoc.has(d)) inDoc.set(d, new Map());
    const m = inDoc.get(d);
    if (!m.has(p.q)) m.set(p.q, new Set());
    m.get(p.q).add(a.answer);
  }
  const out = path.join(DATA, 'packets');
  fs.rmSync(out, { recursive: true, force: true });
  fs.mkdirSync(out, { recursive: true });
  fs.writeFileSync(path.join(out, 'prompts.md'), ['# Prompts and their current answers', '',
    'Canonical names only; each answer also has aliases. (live) prompts are in the game; the rest are researched.', '',
    // At most 60 names a prompt keeps the file readable in one go; a reader checks a long list with grep.
    ...prompts.map((p) => `- **${p.q}**${p.kind === 'live' ? ' (live)' : ''}: ${p.answers.slice(0, 60).map((a) => a.answer).join('; ')}${p.answers.length > 60 ? `; … (${p.answers.length} in all)` : ''}`)].join('\n') + '\n');
  const pick = docs.map((d, i) => [d, i]).filter(([d]) => d.kind === 'social' && (!platform || d.source.startsWith(platform + ':'))
    && (!capturedSince || (d.capturedAt || '') >= capturedSince) && d.text.trim().length >= 40);
  pick.sort((a, b) => a[0].source.localeCompare(b[0].source) || a[0].t - b[0].t);
  let n = 0;
  for (let b = 0; b * size < pick.length; b++) {
    const lines = [];
    for (const [d, i] of pick.slice(b * size, (b + 1) * size)) {
      const known = [...(inDoc.get(i) || new Map())].map(([q, as]) => `[${q}] ${[...as].join(', ')}`);
      lines.push(`### P${++n} · ${d.source} · ${d.postedAt || new Date(d.t * 1000).toISOString().slice(0, 10)} · ${docUrl(d)}`,
        `Known answers here: ${known.length ? known.join(' · ') : 'none'}`, '', d.text.trim(), '');
    }
    fs.writeFileSync(path.join(out, `batch-${String(b + 1).padStart(2, '0')}.md`), lines.join('\n'));
  }
  console.log(`wrote ${pick.length} posts in ${Math.ceil(pick.length / size)} batches to research/data/packets/`);
}

// ---------- main ----------
if (!['count', 'discover', 'packets'].includes(cmd)) {
  console.log('usage: node scripts/corpus.js count [--since YYYY-MM-DD] [--write-db] | discover [--since YYYY-MM-DD] [--top N] | packets [--platform P] [--captured-since YYYY-MM-DD] [--size N]');
  process.exit(1);
}
const docs = loadCorpus();
if (!docs.length) {
  console.log('No corpus yet. Run node scripts/reddit-download.js first.');
  process.exit(1);
}
const latest = docs.reduce((m, d) => (d.t > m ? d.t : m), 0);
const since = args.includes('--since') ? Math.floor(Date.parse(opt('--since')) / 1000) : latest - 3 * 365 * 86400;
const bank = await loadBank();
if (cmd === 'count') {
  count(docs, bank, since);
  writeCount(docs, bank, since, args.includes('--write-db'));
} else if (cmd === 'packets') packets(docs, bank);
else discover(docs, bank, since, Number(opt('--top', 400)));
