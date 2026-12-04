// Turns the TartanConnect club export (research/data/tartanconnect-clubs.csv) into research-db
// expansions for the live club prompts, then `node scripts/pipeline.js --apply` merges them.
//   node scripts/import-tartanconnect.js          writes research/db/tartanconnect.json, prints skips
// Clubs that an existing answer already matches are skipped; the pipeline drops colliding aliases.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { TIER_ORDER, entries, judge, norm } from '../logic.js';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = 'https://tartanconnect.cmu.edu/organizations';
const { default: LIVE } = await import('../prompts.js');

// ---- parse the CSV ----
function parseCsv(text) {
  const rows = [];
  let row = [], cell = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"' && text[i + 1] === '"') cell += '"', i++;
      else if (c === '"') q = false;
      else cell += c;
    } else if (c === '"') q = true;
    else if (c === ',') row.push(cell), (cell = '');
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(cell), rows.push(row), (row = []), (cell = '');
    } else cell += c;
  }
  if (cell || row.length) row.push(cell), rows.push(row);
  return rows.filter((r) => r[0]);
}
const clubs = parseCsv(fs.readFileSync(path.join(ROOT, 'research/data/tartanconnect-clubs.csv'), 'utf8'))
  .slice(1)
  .map(([name, type, cats]) => ({ name: name.replace(/"/g, '').trim(), type, cats: (cats || '').split(',').map((s) => s.trim()).filter(Boolean) }));

// ---- names and aliases ----
const CANON = {
  // TartanConnect spelling → the name students use (TartanConnect name becomes an alias)
  'alpha Kappa Delta Phi': 'Alpha Kappa Delta Phi',
  'cmu filmmakers': 'CMU Filmmakers',
  'acts2fellowship': 'Acts2 Fellowship',
  'Tepper A.I. Club': 'Tepper AI Club',
  'National Society of Black Engineers - Healthcare Innovation Special Interest Group Chapter': 'NSBE Healthcare Innovation SIG',
};
const EXTRA = {
  'Alpha Kappa Psi Professional Business Fraternity': ['Alpha Kappa Psi', 'AKPsi', 'AKPsi Business Fraternity'],
  'CMU HOX Business Fraternity': ['HOX', 'HOX Business Fraternity'],
  'Sigma Eta Pi': ['SEP'],
  'Alpha Epsilon Delta': ['AED'],
  'Iota Phi Theta Fraternity, Inc.': ['Iota Phi Theta', 'Iotas'],
  'Phi Beta Sigma Fraternity, Inc.': ['Phi Beta Sigma', 'Sigmas'],
  'Carnegie AI Safety Initiative': ['CASI', 'AI Safety Initiative'],
  'Effective Altruism CMU': ['Effective Altruism', 'EA CMU'],
  'American Society of Mechanical Engineers': ['ASME'],
  'American Society of Civil Engineers': ['ASCE'],
  'Biomedical Engineering Society, Carnegie Mellon Chapter': ['Biomedical Engineering Society', 'BMES'],
  'Graduate Biomedical Engineering Society': ['GBMES', 'Graduate BMES'],
  'Society of Asian Scientists and Engineers': ['SASE'],
  'American Indigenous Science and Engineering Society': ['AISES'],
  'Women in CyberSecurity': ['WiCyS'],
  'Girls Who Code': ['GWC'],
  'CMU KSEA': ['KSEA', 'Korean-American Scientists and Engineers Association'],
  'CMU Data Structures and Algorithms Club': ['DSA Club'],
  'Computer Graphics & Animation Club': ['CGA Club'],
  'Game Creation Society': ['GCS'],
  'Carnegie Mellon University Model United Nations': ['Model UN', 'MUN', 'CMU Model UN'],
  'Carnegie Mellon Informatics and Mathematics Competition Organizing Team': ['CMIMC'],
  'Hillel Jewish Students Association': ['Hillel', 'CMU Hillel'],
  'Muslim Student Association': ['MSA'],
  'Chinese Student Association': ['CSA'],
  'Korean Student Association': ['KSA'],
  'Korean American Students\' Association (KASA)': ['KASA'],
  'Vietnamese Student Association': ['VSA'],
  'Filipino Student Association': ['FSA'],
  'Japanese Student Association': ['JSA'],
  'Taiwanese Students Association': ['TSA'],
  'Spanish And Latin Student Association': ['SALSA'],
  'Pakistani Student Association': ['PSA'],
  'Chinese Students and Scholars Association': ['CSSA'],
  'Indian Graduate Student Association': ['IGSA'],
  'Middle Eastern and North African Student Association': ['MENASA'],
  'Feminists Engaged in Multicultural Matters and Education': ['FEMME'],
  'Out in Science, Technology, Engineering, and Mathematics': ['oSTEM'],
  'National Organization of Minority Architects Students': ['NOMAS'],
  'Association of Latino Professionals For America': ['ALPFA'],
  'Society for Industrial and Applied Mathematics Student Chapter': ['SIAM'],
  'Society of Physics Students': ['SPS'],
  'User Experience Student Association': ['UXA'],
  'Undergraduate Entrepreneurship Association': ['UEA'],
  'Carnegie Mellon Business Association': ['CMBA'],
  'Smart Woman Securities': ['SWS'],
  'Industrial Design Society of America': ['IDSA'],
  'American Institute of Architecture Students': ['AIAS'],
  'IEEE CMU Chapter': [],
  'Emergency Medical Service': [],
  'CMU Science Olympiad': ['Science Olympiad'],
  'Puzzlehunt CMU': ['Puzzlehunt', 'CMU Puzzle Hunt', 'Puzzle Hunt'],
  'Vermillion Anime Club': ['Anime Club'],
  'Tartan Tap Co.': ['Tartan Tap', 'Tap Co'],
  'Steel City Shershaah': ['Shershaah'],
  'Allied Scholars for Animal Protection': ['ASAP'],
  'Camp Kesem Carnegie Mellon': ['Camp Kesem'],
  'Engineering Ambassadors Network - Carnegie Mellon University': ['Engineering Ambassadors'],
  'The American Society for Artificial Internal Organs - CMU Chapter': ['ASAIO', 'American Society for Artificial Internal Organs'],
  'MTNA (Music Teachers National Association) Collegiate Chapter at Carnegie Mellon University': ['Music Teachers National Association'],
  'Environment & Water Resources Institute (EWRI) Graduate Student Chapter at CMU': ['EWRI'],
  'IDEA @ CMU (Inquiry, Discussion, Exploration, and Argument)': ['IDEA'],
  'History Graduate Student Association': ['History Graduate Student Organization', 'HGSA'],
  'Student Government Executive Branch': ['SG Executive Branch'],
  'Interfraternity Council': ['IFC'],
  'Multicultural Greek Council': ['MGC'],
  'Panhellenic Council': ['Panhel'],
  'TOM Tartans Maker Club': ['TOM Tartans', 'Tikkun Olam Makers'],
  'CMU Summit on US-China Innovation and Entrepreneurship': ['US-China Summit'],
  'SKY@CMU - Meditation Club': ['SKY@CMU', 'SKY Meditation Club'],
  'Mayur - South Asian Student Association': ['Mayur'],
  'CMU OM - An Indian Cultural Organization': ['CMU OM'],
  'CMU Shopno: Bengali Student Association': ['Shopno', 'Bengali Student Association'],
  'SPIRIT: Black Student Union': ['SPIRIT', 'Black Student Union'],
  'Recreational Wallyball Club': ['Wallyball Club'],
  'Tepper Women in Business Club (TWIB)': ['TWIB'],
  'DART (Defense, Aerospace, Robotics & Tech Club)': ['DART', 'Defense, Aerospace, Robotics & Tech Club'],
  'Carnegie Mellon University 岸韵 Chinese Dance Club (ACDC)': ['ACDC'],
};

// TartanConnect names for answers already on a prompt under another name: added as aliases there instead
const DUP = {
  'C#': 'C# Singers', 'Carnegie Tech Radio Club': 'Radio Club', 'CMU Saans': 'Saans', "Scotch'n'Soda Theatre": "Scotch'n'Soda",
  'Student Government Executive Branch': 'Student Senate', 'Undergraduate Student Senate': 'Student Senate',
  'WRCT 88.3FM': 'WRCT', 'IEEE CMU Chapter': 'IEEE',
};

function names(raw) {
  const canonical = CANON[raw] ?? raw.replace(/\s*\(.*?\)\s*/g, ' ').replace(/\s+-\s+.*$|:\s.*$/, '').replace(/,?\s+(Sorority|Fraternity)?,?\s*Inc\.?$/, '').replace(/\s+/g, ' ').trim();
  const out = [raw, ...(EXTRA[raw] ?? [])];
  const paren = raw.match(/\(([^)]+)\)/);
  if (paren && !paren[1].includes(',') && paren[1].split(' ').length <= 2) out.push(paren[1]);
  // drop a CMU prefix or suffix, and a trailing "Club"/"Society", when what is left is still distinctive
  for (const n of [canonical]) {
    const short = n.replace(/^(Carnegie Mellon University|Carnegie Mellon|CMU)\s+/, '').replace(/\s*(@\s*CMU|@CMU|at CMU|at Carnegie Mellon|CMU)$/, '').trim();
    if (short !== n && norm(short).length >= 6) out.push(short);
    const noClub = short.replace(/\s+Club$/, '').trim();
    if (noClub !== short && norm(noClub).length >= 6) out.push(noClub);
  }
  return { canonical, aliases: [...new Set(out.filter((a) => norm(a) && norm(a) !== norm(canonical)))] };
}

// ---- which prompt(s) each club belongs to ----
const P = {
  org: 'Name a CMU student organization',
  greek: 'Name a CMU fraternity or sorority (past or present)',
  music: 'Name a CMU music, a cappella, theater, or comedy group (not dance)',
  dance: 'Name a CMU student dance group (past or present)',
  media: 'Name a CMU student-run publication or media outlet (past or present)',
  tech: 'Name a CMU student engineering, robotics, or tech club, team, or hackathon',
  buggy: 'Name a buggy organization (past or present)',
  tradition: 'Name a CMU tradition',
};

// Not student organizations: university offices, program cohorts, staff programs, SG back-office roles.
const NOT_ORG = new Set([
  'Council of Religious Advisors (CORA)', 'Family Care Initiatives - Human Resources', 'Mindfulness Room Team',
  'TartanConnect Officer Support', 'Interfaith Leadership Development', 'IMPAQT',
  'Student Government Director of Finance & JFC', 'Student Government Director of Organizations & CoSO',
  'MBA Part-Time', 'Tepper MS Programs', 'Masters Communications', 'MSBA Community', 'MSBA Programs SLC',
  'Tepper MSM Program SLC', 'Tepper AI Club', 'History Graduate Student Organization',
]);
const isOrg = (c) => !['Offices', 'Tepper Offices'].includes(c.type) && !NOT_ORG.has(c.name);

const GREEK = new Set([
  'Alpha Chi Omega', 'Alpha Epsilon Pi', 'Alpha Kappa Alpha Sorority Inc.', 'alpha Kappa Delta Phi', 'Alpha Phi',
  'Alpha Phi Alpha Fraternity Inc.', 'Alpha Sigma Phi', 'Delta Delta Delta', 'Delta Gamma', 'Delta Sigma Theta Sorority Inc.',
  'Delta Tau Delta', 'Delta Upsilon', 'Iota Phi Theta Fraternity, Inc.', 'Kappa Alpha Psi Fraternity Inc.', 'Kappa Alpha Theta',
  'Kappa Kappa Gamma', 'Kappa Phi Lambda', 'Lambda Phi Epsilon', 'Omega Psi Phi Fraternity Inc', 'Phi Beta Sigma Fraternity, Inc.',
  'Phi Delta Theta', 'Pi Kappa Alpha', 'Sigma Alpha Epsilon', 'Sigma Chi', 'Sigma Nu', 'Sigma Phi Epsilon', 'Alpha Phi Omega',
  // professional fraternities (Greek-lettered, recruit like chapters); honor societies are left out
  'Alpha Kappa Psi Professional Business Fraternity', 'Sigma Eta Pi', 'CMU HOX Business Fraternity', 'Alpha Epsilon Delta',
]);
const MUSIC = new Set(['C#', 'Counterpoint', 'Joyful Noise', 'CMU Saans', 'The Originals', 'Soundbytes', 'The Treblemakers',
  'Kiltie Band', 'Scotch\'n\'Soda Theatre', 'All University Orchestra', 'Tartan Wind Ensemble', 'CMU Cyphers', 'ReFlexion',
  'Independent Musicians Organization', 'Jazz Club', 'Music Production Club', 'Scottie Sound Bath']);
const DANCE = new Set(['Dancers\' Symposium', 'CMU Abhinaya', 'CMU Bhangra', 'CMU Jiya', 'CMU Raasta', 'CMU Street Styles',
  'Helix Dance Crew', 'Infra Dance Company', 'K-Pop Dance Club', 'Ballroom Dance Club', 'Carnegie Mellon Dance Team',
  'Tartan Salsa', 'Tartan West Coast Swing', 'Tartan Tap Co.', 'CMU Tango Club', 'Steel City Shershaah',
  'Carnegie Mellon University 岸韵 Chinese Dance Club (ACDC)']);
const MEDIA = new Set(['The Tartan', 'WRCT 88.3FM', 'cmuTV', 'Lemon', 'The Oakland Review', 'Big Straw Magazine']);
const TECH = new Set(['ACM@CMU', 'Carnegie AI Safety Initiative', 'Carnegie Mellon Artificial Intelligence Club',
  'Carnegie Mellon Data Science Club', 'Carnegie Mellon Embedded Systems Club', 'Carnegie Mellon Moon Miners',
  'Carnegie Mellon Racing', 'Carnegie Mellon Rocket Command', 'Carnegie Mellon Solar Racing', 'CMU Blockchain Group',
  'CMU ChemE Car', 'CMU ChemE Cube', 'CMU Data Structures and Algorithms Club', 'Carnegie Tech Radio Club', 'Computer Club',
  'Computer Graphics & Animation Club', 'Game Creation Society', 'Girls Who Code', 'ColorStack at CMU', 'Women in CyberSecurity',
  'Tartan NeuroTech', 'TartanAUV', 'The Atlas Project', 'Quantum Computing at Carnegie Mellon', 'Tech4Society',
  'The Big Tech Consortium', 'American Society of Mechanical Engineers', 'American Society of Civil Engineers',
  'Biomedical Engineering Society, Carnegie Mellon Chapter', 'Society of Asian Scientists and Engineers',
  'American Indigenous Science and Engineering Society', 'Women in MechE', 'Graduate Biomedical Engineering Society',
  'Women in Biomedical Engineering', 'CMU KSEA', 'TOM Tartans Maker Club', 'IEEE CMU Chapter', 'Robotics Club', 'ScottyLabs',
  'Engineers Without Borders', 'National Society of Black Engineers', 'Society of Hispanic Professional Engineers',
  'Society of Women Engineers', 'Theme Park Engineering Group', 'Audio Engineering Society @ CMU', 'Automotive Mechanic Club',
  'The American Society for Artificial Internal Organs - CMU Chapter', 'Engineering Ambassadors Network - Carnegie Mellon University']);
const BUGGY = new Set(['Apex', 'Carnegie Involvement Association', 'Fringe', 'Student Dormitory Council (SDC)',
  'SPIRIT: Black Student Union', 'Sigma Nu', 'The Atlas Project']);
const TRADITION = new Set(['Puzzlehunt CMU', 'Bhangra in the Burgh', 'ScottyCon', 'Lunar Gala', 'Greek Sing', 'THE FAIR']);

// Tiers for the student-organization prompt (everything else on TartanConnect is a deep cut).
const ORG_TIER = {
  upper: ['Carnegie Mellon Racing', 'Undergraduate Student Senate', 'Chinese Student Association', 'Korean Student Association',
    'Hillel Jewish Students Association', 'Carnegie Mellon University Model United Nations', 'Game Creation Society',
    'Ballroom Dance Club', 'CMU Bhangra'],
  grad: ['Habitat for Humanity', 'Circle K', 'Alpha Phi Omega', 'Muslim Student Association', 'CMU Debate', 'Mock Trial',
    'Quiz Bowl', 'Puzzlehunt CMU', 'Scholars of Finance', 'TEDxCMU', 'Spring Carnival Committee', 'Sweepstakes',
    'Vietnamese Student Association', 'Taiwanese Students Association', 'Filipino Student Association',
    'Japanese Student Association', 'InterVarsity Christian Fellowship', 'Cru', 'Out@CMU', 'Vermillion Anime Club',
    'CMU Esports', 'CMU Board Game Club', 'Chess Club', 'Engineers Without Borders', 'Carnegie Mellon Rocket Command',
    'Carnegie Mellon Solar Racing', 'Ski & Snowboard Club', 'Men\'s Ultimate Frisbee Club', 'Women\'s Ultimate Frisbee Club',
    'Rugby Football Club', 'Ice Hockey', 'CMU Climbing Club', 'Carnegie Mellon Business Association', 'Tartan Salsa',
    'Street Styles', 'Infra Dance Company', 'K-Pop Dance Club', 'Helix Dance Crew', 'Lunar Gala', 'Greek Sing',
    'Interfraternity Council', 'Panhellenic Council', 'Undergraduate Consulting Club', 'Society of Asian Scientists and Engineers',
    'National Society of Black Engineers', 'Catholic Newman Club', 'Chabad of CMU', 'Asian Christian Fellowship',
    'Mayur - South Asian Student Association', 'Spanish And Latin Student Association', 'Carnegie Mellon Data Science Club',
    'Carnegie Mellon Artificial Intelligence Club', 'Girls Who Code', 'ColorStack at CMU', 'Kiltie Band'],
};
const orgTier = (n) => (ORG_TIER.upper.includes(n) ? 'upper' : ORG_TIER.grad.includes(n) ? 'grad' : 'tenured');
const GREEK_TIER = { 'Iota Phi Theta Fraternity, Inc.': 'grad', 'Phi Beta Sigma Fraternity, Inc.': 'grad', 'Alpha Kappa Psi Professional Business Fraternity': 'grad' };
const TRADITION_TIER = { 'Puzzlehunt CMU': 'grad', 'Bhangra in the Burgh': 'tenured', 'ScottyCon': 'tenured' };
const TECH_TIER = { 'Game Creation Society': 'upper', 'Girls Who Code': 'grad', 'ColorStack at CMU': 'grad', 'TartanAUV': 'grad',
  'Society of Asian Scientists and Engineers': 'grad', 'American Society of Mechanical Engineers': 'grad', 'CMU Blockchain Group': 'grad',
  'Carnegie Tech Radio Club': 'grad', 'Computer Club': 'grad' };
// each expansion needs exactly one gem for the validator; the live gem wins on merge and this drops to Tenured
const GEMS = { org: 'Tartan Time Travelers', greek: 'Sigma Eta Pi', music: 'Scottie Sound Bath', dance: 'Tartan Tap Co.',
  media: 'Big Straw Magazine', tech: 'The Atlas Project', buggy: 'The Atlas Project', tradition: 'ScottyCon' };

const buckets = Object.fromEntries(Object.keys(P).map((k) => [k, []]));
for (const c of clubs) {
  if (isOrg(c)) buckets.org.push([c, orgTier(c.name)]);
  if (GREEK.has(c.name)) buckets.greek.push([c, GREEK_TIER[c.name] ?? 'tenured']);
  if (MUSIC.has(c.name)) buckets.music.push([c, 'tenured']);
  if (DANCE.has(c.name)) buckets.dance.push([c, 'tenured']);
  if (MEDIA.has(c.name)) buckets.media.push([c, 'tenured']);
  if (TECH.has(c.name)) buckets.tech.push([c, TECH_TIER[c.name] ?? 'tenured']);
  if (BUGGY.has(c.name)) buckets.buggy.push([c, 'tenured']);
  if (TRADITION.has(c.name)) buckets.tradition.push([c, TRADITION_TIER[c.name] ?? 'tenured']);
}

const skipped = [];
const aliasAdds = [];
const prompts = [];
for (const [key, list] of Object.entries(buckets)) {
  const live = LIVE.find((p) => p.q === P[key]);
  if (!live) throw new Error(`no live prompt: ${P[key]}`);
  const answers = [];
  const keys = new Set(entries(JSON.parse(JSON.stringify(live))).map((e) => e.key));
  for (const [c, tier] of list) {
    const { canonical, aliases } = names(c.name);
    // already on the list under one of its names (exact match after normalising)?
    const dup = DUP[c.name] ? judge(live, DUP[c.name]).answer && DUP[c.name] : [canonical, ...aliases].find((n) => keys.has(norm(n)));
    if (dup) {
      const existing = judge(live, dup).answer;
      for (const n of [c.name, canonical]) if (!keys.has(norm(n))) aliasAdds.push([live, existing, n]), keys.add(norm(n)); skipped.push(`${key}: "${c.name}" already listed as "${judge(live, dup).answer}"`); continue; }
    answers.push({
      canonical, aliases,
      verification: 'verified',
      prevalence: { official: 1, studentPress: 0, reddit: 0, social: 0, news: 0, archive: 0, reference: 0, firstMonth: false },
      suggestedTier: canonical === names(GEMS[key]).canonical ? 'scotty' : tier,
      tierRationale: tier === 'tenured' ? 'Registered on TartanConnect; few players would think of it.' : 'Large or visible registered organization.',
      evidence: [{ url: SRC, type: 'official', date: '2026-12', note: `TartanConnect directory: ${c.type}${c.cats.length ? ` (${c.cats.join(', ')})` : ''}` }],
      humanTier: null, humanStatus: null, humanNotes: '',
    });
  }
  if (!answers.some((a) => a.suggestedTier === 'scotty')) throw new Error(`${key}: gem ${GEMS[key]} missing or already listed`);
  prompts.push({
    id: `tartanconnect-${key}`, q: P[key], status: 'ready', existingPrompt: P[key],
    inclusionRule: 'Organizations registered on TartanConnect (CMU\'s official org directory, export of 2026-12) that fit this prompt and are not already on it.',
    edgeCases: [
      'University offices, Tepper offices, program cohorts and staff-run programs are not student organizations.',
      'Honor societies (Tau Beta Pi, Pi Tau Sigma, Phi Kappa Phi, Sigma Tau Delta, Mortarboard) are not fraternities or sororities; professional fraternities are.',
      'Councils (IFC, Panhellenic, MGC, Inter A Cappella Council) are student organizations but not chapters or performing groups.',
    ],
    gem: names(GEMS[key]).canonical,
    answers,
    rejected: [],
  });
}

fs.writeFileSync(path.join(ROOT, 'research/db/tartanconnect.json'), JSON.stringify({ category: 'tartanconnect', researchedAt: '2026-12-04', prompts }, null, 2) + '\n');
for (const [live, answer, n] of aliasAdds) {
  for (const t of TIER_ORDER) {
    if (t === 'scotty') { if (live.scotty.split('|')[0] === answer) live.scotty += '|' + n; continue; }
    const i = (live[t] ?? []).findIndex((x) => x.split('|')[0] === answer);
    if (i >= 0) live[t][i] += '|' + n;
  }
}
const quote = (x) => `'${x.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
const head = fs.readFileSync(path.join(ROOT, 'prompts.js'), 'utf8').split('export default [')[0];
const body = LIVE.map((p) => {
  const lines = ['  {', `    q: ${quote(p.q)},`];
  if (p.pgh) lines.push('    pgh: true,');
  for (const t of TIER_ORDER) {
    if (t === 'scotty') lines.push(`    scotty: ${quote(p.scotty)},`);
    else if (p[t]?.length) lines.push(`    ${t}: [${p[t].map(quote).join(', ')}],`);
  }
  return lines.concat('  },').join('\n');
}).join('\n');
fs.writeFileSync(path.join(ROOT, 'prompts.js'), `${head}export default [\n${body}\n];\n`);
console.log(`${aliasAdds.length} TartanConnect names added as aliases to existing answers`);
for (const p of prompts) console.log(`${p.id}: ${p.answers.length} new`);
console.log(skipped.join('\n'));
