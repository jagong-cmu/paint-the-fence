// Usernames will show on public leaderboards, so slurs, sexual terms and hate references are refused.
// Used by accounts.js (usernameProblem), so the sign-up form and the server apply the same rule.
//
// How a name is checked:
//   1. lowercased, leetspeak undone (0→o, 1→i, 3→e, 4→a, 5→s, 7→t, 8→b, 9→g) and underscores dropped;
//   2. innocent words that happen to contain a blocked one ("peacock", "assist", "Scunthorpe") are blanked out;
//   3. ANYWHERE words may not appear anywhere in what is left; also checked with stretched letters squeezed
//      ("fuuuuck"), which only applies to words without a double letter of their own;
//   4. WORDS are short words that are too often part of ordinary ones ("ass" in "class", "cum" in "document"):
//      they are refused only as a whole part of the name (between underscores or digits) or as the whole name.
// No filter catches everything: a name that slips through can still be renamed or removed by an admin later.

const ANYWHERE = [
  // profanity and sexual terms
  'fuck', 'fuk', 'fuq', 'phuck', 'shit', 'cunt', 'bitch', 'biatch', 'whore', 'slut', 'porn', 'pussy', 'penis', 'vagina',
  'dildo', 'cock', 'dick', 'jizz', 'boner', 'blowjob', 'handjob', 'rimjob', 'cumshot', 'creampie', 'orgasm', 'horny',
  'milf', 'hentai', 'sexy', 'nude', 'nudes', 'boob', 'titties', 'asshole', 'dumbass', 'jackass', 'fatass', 'smartass',
  'asshat', 'asswipe', 'bastard', 'wank', 'twat', 'bollock', 'cuck', 'testicle', 'scrotum', 'erection', 'masturbat',
  'molest', 'rapist', 'pedo', 'paedo', 'incest', 'bestiality', 'necrophil',
  // slurs
  'nigger', 'nigga', 'niggr', 'nigg', 'faggot', 'fagot', 'retard', 'tranny', 'kike', 'chink', 'wetback', 'beaner',
  'gypsy', 'raghead', 'towelhead', 'sandnigger', 'shemale',
  // hate and harm
  'nazi', 'hitler', 'kkk', 'swastika', 'holocaust', 'whitepower', 'siegheil', 'killyourself', 'killurself',
  'schoolshoot', 'terrorist',
];
const WORDS = ['ass', 'arse', 'cum', 'tit', 'tits', 'sex', 'anal', 'anus', 'rape', 'fag', 'spic', 'coon', 'gook', 'paki',
  'dyke', 'negro', 'hoe', 'thot', 'heil', 'kys', 'jap', 'nig', 'prick', 'semen', 'clit'];
// Ordinary words containing a blocked one. Blanked out before the ANYWHERE check.
const ALLOW = [
  'peacock', 'hancock', 'cockatoo', 'cockpit', 'cockroach', 'cocktail', 'shuttlecock', 'woodcock', 'gamecock', 'hitchcock',
  'dickens', 'dickinson', 'dickson', 'benedick', 'riddick', 'scunthorpe', 'therapist', 'pedometer', 'torpedo',
  'encyclopedia', 'thorny', 'fukushima', 'shiitake', 'shitake', 'cuckoo', 'swank', 'nigeria', 'sexyback',
  'documentary', 'nazir', 'kikeriki', 'pornpong', 'chinking',
].sort((a, b) => b.length - a.length);

const LEET = { 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 7: 't', 8: 'b', 9: 'g' };
const unleet = (s) => s.replace(/[0-9]/g, (d) => LEET[d] ?? d);
const squeeze = (s) => s.replace(/(.)\1+/g, '$1'); // every run of a letter down to one
const shorten = (s) => s.replace(/(.)\1{2,}/g, '$1$1'); // runs of three or more down to two ("niggger")
const hasDouble = (w) => /(.)\1/.test(w);
const blank = (s) => ALLOW.reduce((t, w) => t.split(w).join('.'), s);

export function offensiveName(name) {
  const lower = String(name).toLowerCase();
  const plain = unleet(lower).replace(/_/g, '');
  const open = blank(plain); // allowed words blanked first, so squeezing can't turn "cockatoo" into "cockato"
  const forms = [open, shorten(open)];
  const squeezed = squeeze(open);
  if (ANYWHERE.some((w) => forms.some((f) => f.includes(w)) || (!hasDouble(w) && squeezed.includes(w)))) return true;
  // Whole parts: split on underscores and between letters and digits, before and after undoing leetspeak.
  const parts = new Set([
    ...lower.split(/_+|(?<=[a-z])(?=\d)|(?<=\d)(?=[a-z])/),
    ...unleet(lower).split(/_+/),
    plain,
  ].flatMap((p) => [p, squeeze(p), shorten(p)]).filter(Boolean));
  return WORDS.some((w) => parts.has(w));
}
