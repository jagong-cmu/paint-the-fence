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
      hit(s, d, /^[A-Z]/.test(toks[i]) && !starts[i]);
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
