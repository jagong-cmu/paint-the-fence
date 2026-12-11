// Matching answers against a text corpus (Reddit posts and comments, captured social posts).
// Pure functions, used by scripts/corpus.js and tested in test/corpus.test.js.

export const MAX_N = 6; // longest alias, in words, worth matching

const clean = (text) => text.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/&/g, ' and ');

// "Gates-Hillman Center's café" -> ['Gates', 'Hillman', 'Center', 's', 'cafe']. Keeps + and # (C++, C#).
export function tokens(text) {
  return clean(text).split(/[^A-Za-z0-9+#]+/).filter(Boolean);
}

// Tokens plus, for each, whether it opens a sentence (start of text, or after . ! ? or a line break).
export function tokensWithStarts(text) {
  const s = clean(text);
  const toks = [];
  const starts = [];
  const re = /[A-Za-z0-9+#]+/g;
  let m;
  let last = 0;
  let open = true;
  while ((m = re.exec(s))) {
    const gap = s.slice(last, m.index);
    if (/[.!?\n]/.test(gap)) open = true;
    toks.push(m[0]);
    starts.push(open);
    open = false;
    last = m.index + m[0].length;
  }
  return { toks, starts };
}

export const isAcronym = (word) => /^[A-Z0-9]{2,5}$/.test(word) && /[A-Z]/.test(word);

// Capitalised words that are ordinary English when shouted ("THIS IS SO BAD"), so useless as acronyms.
const WORDLIKE = new Set('A AN AM AS AT BE BY DO GO HE HI IF IN IS IT ME MY NO OF OH OK ON OR SO TO UP US WE ALL AND ANY ARE BUT CAN DID FOR GET GOT HAS HAD HER HIM HIS HOW ITS LOL NOT NOW ONE OUR OUT SEE SHE THE TOO TWO WAS WHO WHY YES YET YOU'.split(' '));

// One alias -> the ways to find it, or [] for aliases too short or vague to count.
//   mode 'cs': acronyms (GHC, CUC, UC) match only in capitals, so "uc" in a URL or "mi" in prose do not count.
//   mode 'ci': everything else matches in any case. Single words can switch to 'cap' later (see decideMode).
export function aliasSpecs(alias) {
  // A leading "the" is dropped ("The Fence" ~ "Fence"), unless one ordinary word would be left: "The Save"
  // is a famous Penguins moment, "save" is not.
  let toks = tokens(alias.trim());
  if (/^the$/i.test(toks[0] ?? '') && toks.length > 2) toks = toks.slice(1);
  if (!toks.length || toks.length > MAX_N) return [];
  const key = toks.join(' ').toLowerCase();
  if (key.replace(/ /g, '').length < 2) return [];
  if (toks.length === 1 && /^\d{1,2}$/.test(toks[0])) return []; // bus "15" would match inside "15-122"
  if (toks.length === 1 && WORDLIKE.has(toks[0].toUpperCase())) return [];
  const acronym = toks.length === 1 && isAcronym(toks[0]);
  const specs = [{ key, orig: toks.join(' '), mode: acronym ? 'cs' : 'ci', single: toks.length === 1, numeric: /^[\d ]+$/.test(key) }];
  // "15-112" is also written "15112"
  if (toks.length === 2 && toks.every((t) => /^\d+$/.test(t))) specs.push({ key: toks.join(''), orig: toks.join(''), mode: 'ci', single: true, numeric: true });
  return specs;
}

// Scan every doc once. `index` is a Map key -> [spec...]. Calls hit(spec, docIndex, capitalizedMidSentence).
// The longest name wins: inside "Carnegie Mellon" the alias "Mellon" (of Mellon Bank) does not count, and
// inside "Computer Science" neither does "Computer".
export function scanDocs(docs, index, hit) {
  for (let d = 0; d < docs.length; d++) {
    const { toks, starts } = tokensWithStarts(docs[d].text);
    const lower = toks.map((t) => t.toLowerCase());
    const found = []; // [start, length, spec]
    for (let i = 0; i < lower.length; i++) {
      let key = '';
      for (let n = 1; n <= MAX_N && i + n <= lower.length; n++) {
        key = n === 1 ? lower[i] : `${key} ${lower[i + n - 1]}`;
        const specs = index.get(key);
        if (!specs) continue;
        const span = n === 1 ? toks[i] : toks.slice(i, i + n).join(' ');
        for (const s of specs) if (s.mode !== 'cs' || span === s.orig) found.push([i, n, s]);
      }
    }
    for (const [i, n, s] of found) {
      if (found.some(([j, m]) => m > n && j <= i && j + m >= i + n)) continue;
      hit(s, d, /^[A-Z]/.test(toks[i]) && !starts[i], i);
    }
  }
}

// A single word that students mostly write in lower case mid-sentence ("hunt", "rolls", "pop") is an
// ordinary English word in most uses. Count it only where it is capitalised mid-sentence.
export function decideMode(spec, total, capMid) {
  if (spec.mode !== 'ci' || !spec.single || spec.numeric) return spec.mode;
  if (total < 20) return 'ci';
  return capMid / total < 0.4 ? 'cap' : 'ci';
}

export function docUrl(doc) {
  if (doc.url) return doc.url;
  if (doc.kind === 'social') return `(${doc.source}, no link)`; // e.g. LinkedIn and Sidechat items
  if (doc.kind === 'post') return `https://www.reddit.com/r/${doc.sub}/comments/${doc.id}/`;
  return `https://www.reddit.com/r/${doc.sub}/comments/${String(doc.link_id).replace(/^t3_/, '')}/comment/${doc.id}/`;
}

// Which prompt is a new term an answer to? Scores every prompt on four kinds of context and returns the
// best few, with the reasons. Pure: the caller supplies where the term and each prompt's answers occur.
//   termPos      [[doc, tokenPos], ...] every use of the term
//   promptPos    per prompt: Map doc -> [{ pos, answer }]  (uses of that prompt's answers)
//   nDocs        corpus size; promptDocs[pi] = docs mentioning prompt pi anywhere
//   accountOf    doc -> social account ("instagram:@cmubuggy") or null
//   affinity     Map account -> Map pi -> lift: how much more that account talks about prompt pi than the corpus does
//   heads        per prompt: Map last-word -> number of its answers ending in it ("hall" -> 12)
//   termHead     last word of the term, lower case
//   answerDocs   Map answer -> docs mentioning it; an answer in a big share of the corpus ("CMU",
//                "Pittsburgh") says little about a term next to it, so its weight falls to 0 at 1 doc in 16
// Signals: an answer within `window` words (a list, a sentence: strongest); an answer anywhere in the same
// post (weighted by how unusual that is); the term being used by accounts that talk about the prompt;
// the term ending in the same word as several of the prompt's answers ("... Hall", "... House").
export function contextLinks({ termPos, promptPos, nDocs, promptDocs, accountOf, affinity, heads, termHead, answerDocs, window = 30, top = 3 }) {
  const weight = (answer) => Math.max(0, Math.min(2, (Math.log2(nDocs / Math.max(1, answerDocs.get(answer) || 1)) - 4) / 3));
  const termDocs = new Map();
  for (const [d, pos] of termPos) {
    if (!termDocs.has(d)) termDocs.set(d, []);
    termDocs.get(d).push(pos);
  }
  const nTerm = termDocs.size;
  const out = [];
  promptPos.forEach((byDoc, pi) => {
    const near = new Map(); // answer -> docs where it is within the window
    let nearDocs = 0;
    let nearW = 0;
    let coDocs = 0;
    const coAnswers = new Map();
    for (const [d, poss] of termDocs) {
      const hits = byDoc.get(d);
      if (!hits) continue;
      coDocs++;
      let best = 0;
      for (const h of hits) {
        coAnswers.set(h.answer, (coAnswers.get(h.answer) || 0) + 1);
        const w = weight(h.answer);
        if (w > 0 && poss.some((p) => Math.abs(p - h.pos) <= window)) { best = Math.max(best, w); near.set(h.answer, (near.get(h.answer) || 0) + 1); }
      }
      if (best) { nearDocs++; nearW += best; }
    }
    const lift = coDocs && promptDocs[pi] ? (coDocs / nTerm) / (promptDocs[pi] / nDocs) : 0;
    const accounts = new Map();
    let acct = 0;
    for (const d of termDocs.keys()) {
      const a = accountOf(d);
      const l = a && affinity.get(a)?.get(pi);
      if (l && l >= 2) { acct += Math.log2(l); accounts.set(a, (accounts.get(a) || 0) + 1); }
    }
    const headN = termHead ? heads[pi].get(termHead) || 0 : 0;
    const head = headN >= 2;
    // Near answers count in proportion to how much of the term's use they explain.
    const score = 2 * nearW * Math.min(1, (3 * nearDocs) / nTerm) + (lift >= 2 ? coDocs * Math.log2(lift) * 0.5 : 0) + Math.min(acct, 3 * nTerm) * 0.5 + (head ? 3 + Math.log2(headN) : 0);
    if (score < 2 || (!nearDocs && coDocs < 2 && !head && !accounts.size)) return;
    out.push({ pi, score, nearDocs, coDocs, lift, near: [...near.entries()].sort((a, b) => b[1] - a[1]).map(([a]) => a),
      seenWith: [...coAnswers.entries()].sort((a, b) => b[1] - a[1]).map(([a]) => a), accounts: [...accounts.keys()], head: head ? termHead : null, headN });
  });
  return out.sort((a, b) => b.score - a.score).slice(0, top);
}

// "Doherty Hall" -> "hall"; "15-445" -> "#course"; single words have no head (a head is the generic part).
export function headWord(text) {
  if (/^\d{2}-\d{3}$/.test(text)) return '#course';
  const w = text.toLowerCase().split(/[^a-z0-9+#]+/).filter(Boolean);
  return w.length > 1 ? w.at(-1) : null;
}
