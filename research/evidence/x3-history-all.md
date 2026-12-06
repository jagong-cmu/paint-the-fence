# x3 history batch (key `history`), 2026-12-05

DB file: `research/db/x3-history.json`. Web searches used: 19 of 25.

The richest new source was the **CMU Libraries Architecture Archives, Buildings and Plans Database**
(https://stanley.library.cmu.edu/buildings/findrecords.php). Its search form POSTs to `recordlist.php`, and
a query with `-max=all` returns all 183 records, each with a "Current Name" and "Other Names". Most of the new
former names come from it.

## Name a Nobel laureate tied to CMU (faculty or alum): no change
- cmu.edu/about/awards.html (read Dec 2026) still lists the same 21 laureates as the bank. cmu.edu/125/stories/nobel-prizes.html also lists 21.
- 2026 laureates: NSF names R. E. Hall, Woodford, Halzen, Deisseroth, Hegemann and Nagel. None is CMU-linked, and CMU announced none.
- The set is complete. No aliases are needed: "Ed Prescott", "Davisson" and "Clinton J. Davisson" already match.
- I made no db object for this prompt, because the validator rejects a prompt with zero answers.

## Name a CMU president or provost (past or present): closed set confirmed, aliases only
- Past presidents page: Hamerschlag, Baker, Doherty, Warner, Stever, Cyert, Mehrabian, Cohon and Suresh. Jahanian was interim and is now president.
- Past provosts page: Weingart (interim), Jahanian, Urban (interim), Kamlet, Christiano, Jordan, Crecine, Berg/Van Horn, Weber, Schatz and E. D. Smith. Garrett is still provost (campus comm, 2026-10-06).
- Every one of them is in the bank. I found no acting president between Baker and Doherty; Wikipedia's infobox goes straight from Baker to Doherty.
- **Aliases to add by hand** (no db object, because there are no new answers):
  - John Warner: add `Jake Warner`. Source: https://en.wikipedia.org/wiki/John_Warner_(college_president), "known best as Jake Warner".
  - Jared Cohon: add `Jerry Cohon`. Source: https://www.cmu.edu/leadership/president/campus-comms/03-17-24, "President Emeritus Jerry Cohon".
  - The same two aliases are recorded as `aliasSuggestions` on the namesake prompt object.

## Name a former name of CMU or one of its colleges, schools or buildings (+15 verified)
| Answer | Tier | Status | Source |
|---|---|---|---|
| New House (Stever House) | grad | verified | Arch DB #147; cmu.edu/cmnews 2003; green-buildings page; 2008 blog |
| Department of Modern Languages | grad | verified | cmu.edu news 2024-03 (renamed LCAL) |
| Department of Drama | tenured | verified | CFA timeline (1914); cfa.cmu.edu/about (1995 schools) |
| Department of Music | tenured | verified | School of Music history; cfa.cmu.edu/about |
| School of Applied Industries | tenured | verified | Arch DB #20, #37 |
| College Club (Whitfield Hall) | tenured | verified | Arch DB #55 |
| Canterbury House (Spirit House) | tenured | verified | Arch DB #14, #67 |
| Administration Building (Warner Hall) | tenured | verified | Arch DB #102 |
| University Computer Center / ITC (Cyert Hall) | tenured | verified | Arch DB #118 |
| Electronic Materials Technology Building (Roberts Hall) | tenured | verified | Arch DB #143, #136 |
| Carnegie Mellon Child Center (Cyert Center) | tenured | verified | Arch DB #151 |
| Charles Dreifuss House (President's House) | tenured | verified | Arch DB #152 |
| Court of Honor (Hornbostel Mall) | tenured | verified | Arch DB #161 (a landscape: loose fit) |
| Nano Bio Energy Technologies Building (Scott Hall) | tenured | verified | Arch DB #174 |
| Mine Safety Laboratory Building (Newell-Simon) | tenured | verified | Arch DB #58, #149 |

Aliases: Administration Hall + `Central Building` (Arch DB #35); Engineering Hall + `Engineering and Science Hall`
(#27); Collaborative Innovation Center + `Center for Technology Research and Development` (#162); School of
Applied Design + `Department of Applied Design` (cfa.cmu.edu/about, 1918).

Concerns settled:
- The CEE Porter Hall history (cee.engineering.cmu.edu, 2021-09) confirms that Industries Hall (the live gem) was the building's name until September 1951. The west end then became Porter Hall and the rest became Administration Hall, which was renamed Baker Hall in 1960.
- "Central Building", single-source in an earlier round, is now confirmed by the archives database.

Rejected:
- Project labels: Research/Computer Building, Buildings A-D, Power Plant.
- Generic garden names.
- East Campus.
- Department of Architecture/Design/Art, which are only implied by sources.
- College of Industries, unseen in any source.
- Hill-dorm Hall/House variants.

## Name a person something at CMU is named after (+4 verified)
| Answer | Tier | Status | Source |
|---|---|---|---|
| John L. Porter (Porter Hall; bequest of Augusta F. Porter) | upper | verified | cee.engineering.cmu.edu 70th-anniversary article, 2021-09 |
| Henry Hornbostel (Hornbostel Mall) | grad | verified | Arch DB #161; Wikipedia |
| Thomas Mellon (Mellon Institute) | tenured | verified | Wikipedia CMU article |
| Claire and John Bertucci (Bertucci Nanotechnology Lab) | tenured | verified | ece.cmu.edu 2016-07; nanofab.ece.cmu.edu |

Rejected:
- Henry Kirke Porter: only Find a Grave says so, and CMU contradicts it.
- Robert E. Gesling: named only by LLM-generated sites, which also give wrong dates.
- Purnell, Rangos, Wiegand, Kirr: no source names the person.
- Whitfield: no source ties Whitfield Hall to Louise Whitfield Carnegie.

## Name a CMU campus or location outside Pittsburgh (+1 verified, +1 single-source)
- **Saxonburg** (Carnegie Tech Nuclear Research Center and synchrocyclotron, 1948-1950s): tenured, verified. Sources: cmu.edu/125 synchrocyclotron story, the CMU Libraries archives post (2023-10) and Arch DB #68 and #88.
- **Bushy Run** (Mellon Institute labs near Export, PA, acquired 1967): tenured, single-source (Arch DB #80 and #81).
- cmu.edu/about/locations names only Miami, Africa, Portugal and Qatar. I found no news of Silicon Valley closing, so nothing is removed.

## Name something associated with Andrew Carnegie (+13 verified)
All tenured except Henry Phipps (grad). Sources are Wikipedia: the Andrew Carnegie article, plus the Henry Phipps Jr., Lake Carnegie, Apatosaurus and Carnegie Quarry articles.
- Henry Phipps
- Lake Carnegie
- Apatosaurus louisae
- Carnegie Quarry
- Herbert Spencer
- Mark Twain
- Lucy Furnaces
- Pittsburgh Bessemer Steel Works
- George Pullman
- James Bertram
- Anchor Cotton Mills
- An American Four-in-Hand in Britain
- William Ewart Gladstone

Rejected:
- Social Darwinism: not in the text I read.
- Phipps Conservatory: Phipps's gift, not Carnegie's.
- Brontosaurus.

## NEW: Name a Turing Award or Nobel Prize winner tied to CMU (32 answers, all verified)
- Merges the live Nobel prompt (21) with the retired Turing prompt (13). Simon and Hinton are on both lists, so the total is 32.
- Every answer is on cmu.edu/about/awards.html (21 Nobel, 13 Turing) and Wikipedia's List of CMU people.
- The 2025 Turing winners (Bennett and Brassard, announced 2026-03) have no CMU tie.
- Tiers: freshman Simon, Nash; tryhard Hinton; upper Newell, Reddy, Blum, Kydland, Prescott, Hansen, Lucas, Modigliani;
  grad Clarke, Scott, Perlis, Goldwasser, Feigenbaum, Miller, Pople, Williamson, Shull, Kohn, Mortensen;
  tenured Sutherland, Floyd, Valiant, Stern, Flory, Lauterbur, Yonath, Rubin, Hall.
- **Gem: Clinton Davisson.** He was Carnegie Tech assistant professor of physics from 1911 to 1917 and won the 1937 Physics Nobel for electron diffraction (the Davisson-Germer experiment). Sources: the cmu.edu awards page, cmu.edu/125 Nobel page and Wikipedia.
- John L. Hall, the live Nobel gem, moves to tenured.
