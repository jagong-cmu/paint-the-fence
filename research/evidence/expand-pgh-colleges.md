# expand-pgh-colleges

**Prompt:** Name a Pittsburgh college or university (not CMU)

**Expands existing prompt:** Name a Pittsburgh college or university (not CMU)

**Inclusion rule:** A degree- or diploma-granting college, seminary, nursing school or accredited career school whose main campus is or was in Allegheny County and that Wikipedia lists as a Pittsburgh institution; schools elsewhere in the metro (Greensburg, Washington, Latrobe, Beaver Falls, Ambridge) do not count.

**Answer count:** 17 live + 18 new = 35

## Edge-case rulings

- The live list already uses Allegheny County as its boundary (Robert Morris in Moon, La Roche in McCandless, PSU Greater Allegheny in McKeesport), so the same boundary is used here.
- Closed schools count (the live list already has the Art Institute of Pittsburgh, closed 2023).
- Former names (Pennsylvania College for Women, Mount Mercy) are aliases of Chatham/Carlow, not new answers.
- National online-first chains (University of Phoenix) are rejected; local campuses of career chains with their own Wikipedia listing are tenured.

## Answers (gem: Avery College)

- **UPMC Shadyside School of Nursing** [Shadyside School of Nursing | Shadyside Hospital School of Nursing | UPMC School of Nursing]: grad, verified. Hospital nursing school in Shadyside, where many CMU students live. Sources: https://en.wikipedia.org/wiki/List_of_colleges_and_universities_in_Pittsburgh (reference, 2026-12)
- **Pittsburgh Filmmakers** [Pittsburgh Filmmakers School of Film, Photography, and Digital Media | Filmmakers]: grad, verified. Known Oakland arts school/cinema. Sources: https://en.wikipedia.org/wiki/Category:Universities_and_colleges_in_Pittsburgh (reference, 2026-12); https://en.wikipedia.org/wiki/List_of_colleges_and_universities_in_Pittsburgh (reference, 2026-12)
- **ITT Technical Institute** [ITT Tech | ITT]: grad, verified. Defunct national chain with a Pittsburgh campus; recognisable from TV ads. Sources: https://en.wikipedia.org/wiki/List_of_colleges_and_universities_in_Pittsburgh (reference, 2026-12)
- **Byzantine Catholic Seminary** [Byzantine Catholic Seminary of Saints Cyril and Methodius | Byzantine Seminary | Saints Cyril and Methodius Seminary]: tenured, verified. Small seminary on the North Side. Sources: https://en.wikipedia.org/wiki/List_of_colleges_and_universities_in_Pennsylvania (reference, 2026-12); https://en.wikipedia.org/wiki/List_of_colleges_and_universities_in_Pittsburgh (reference, 2026-12); https://en.wikipedia.org/wiki/Category:Universities_and_colleges_in_Pittsburgh (reference, 2026-12)
- **West Penn Hospital School of Nursing** [West Penn School of Nursing]: tenured, verified. Hospital diploma school in Bloomfield. Sources: https://en.wikipedia.org/wiki/List_of_colleges_and_universities_in_Pittsburgh (reference, 2026-12)
- **Bidwell Training Center** [Bidwell]: tenured, verified. Career training center in Manchester (1968). Sources: https://en.wikipedia.org/wiki/List_of_colleges_and_universities_in_Pittsburgh (reference, 2026-12)
- **Vet Tech Institute**: tenured, verified. Two-year veterinary technician school. Sources: https://en.wikipedia.org/wiki/List_of_colleges_and_universities_in_Pennsylvania (reference, 2026-12); https://en.wikipedia.org/wiki/List_of_colleges_and_universities_in_Pittsburgh (reference, 2026-12)
- **Bradford School** [Bradford School Pittsburgh]: tenured, verified. For-profit career school, closed 2018. Sources: https://en.wikipedia.org/wiki/List_of_colleges_and_universities_in_Pennsylvania (reference, 2026-12); https://en.wikipedia.org/wiki/List_of_colleges_and_universities_in_Pittsburgh (reference, 2026-12); https://en.wikipedia.org/wiki/Category:Universities_and_colleges_in_Pittsburgh (reference, 2026-12)
- **Le Cordon Bleu Institute of Culinary Arts** [Le Cordon Bleu | Le Cordon Bleu Pittsburgh | Pennsylvania Culinary Institute]: tenured, verified. Former culinary school downtown. Sources: https://en.wikipedia.org/wiki/Category:Universities_and_colleges_in_Pittsburgh (reference, 2026-12)
- **Duff's Business Institute** [Duff's | Duffs Business Institute]: tenured, verified. Historic downtown business school. Sources: https://en.wikipedia.org/wiki/List_of_colleges_and_universities_in_Pittsburgh (reference, 2026-12)
- **Western Female Collegiate Institute**: tenured, verified. 19th-century women's school; a pure history answer. Sources: https://en.wikipedia.org/wiki/Category:Universities_and_colleges_in_Pittsburgh (reference, 2026-12)
- **Institute of Medical Careers**: tenured, verified. Health-careers school in Penn Hills. Sources: https://en.wikipedia.org/wiki/List_of_colleges_and_universities_in_Pennsylvania (reference, 2026-12)
- **All-State Career School** [All State Career School | All-State]: tenured, verified. Career school with a West Mifflin campus. Sources: https://en.wikipedia.org/wiki/List_of_colleges_and_universities_in_Pennsylvania (reference, 2026-12)
- **Kaplan Career Institute** [Kaplan]: tenured, verified. Career-school chain with a Pittsburgh campus. Sources: https://en.wikipedia.org/wiki/List_of_colleges_and_universities_in_Pittsburgh (reference, 2026-12)
- **Everest Institute** [Everest]: tenured, verified. Career-school chain with a Pittsburgh campus. Sources: https://en.wikipedia.org/wiki/List_of_colleges_and_universities_in_Pittsburgh (reference, 2026-12)
- **Saint Paul Seminary** [St. Paul Seminary]: tenured, single-source. Diocesan seminary; listed without a location, so single-source. Sources: https://en.wikipedia.org/wiki/List_of_colleges_and_universities_in_Pittsburgh (reference, 2026-12)
- **Dean Institute of Technology** [Dean Tech]: tenured, single-source. Trade school listed without a location; single-source. Sources: https://en.wikipedia.org/wiki/List_of_colleges_and_universities_in_Pittsburgh (reference, 2026-12)
- **Avery College** [Allegheny Institute | Avery Institute]: scotty, verified. Gem candidate: founded 1849 by abolitionist Charles Avery for African-American students in Allegheny City (now the North Side), closed 1873; its basement reportedly hid an Underground Railroad tunnel. Strong replacement for the live gem (PIMS); if PIMS stays, drop this to tenured. Sources: https://en.wikipedia.org/wiki/Avery_College (reference, 2026-12)

## Rejected

- **Seton Hill, Saint Vincent, Washington & Jefferson, Geneva, Slippery Rock, Grove City, Pitt-Greensburg, Westmoreland CC, Butler CC, Penn State New Kensington/Beaver/Fayette, Trinity School for Ministry**: Outside Allegheny County (Wikipedia lists them as regional, not Pittsburgh).
- **University of Phoenix**: National online chain.
- **Pennsylvania College for Women, Mount Mercy College, Western University of Pennsylvania**: Former names of Chatham, Carlow and Pitt; recommend as aliases.
- **Allegheny College**: In Meadville; a common wrong answer.

## Live answers found wrong or outdated

- Live grad answer "Pittsburgh Technical College": Wikipedia's PA list marks it closed in 2024. Still valid if the prompt allows past schools (the live list already has the closed Art Institute), but the prompt does not say "past or present".
- Live "Art Institute of Pittsburgh": closed 2023 (marked CLOSED on the Pittsburgh list).

## Missing aliases on live answers (recommend adding on merge)

- Chatham: add "Pennsylvania College for Women".
- Carlow: add "Mount Mercy".
- Pitt: add "Western University of Pennsylvania".

## Queries run (round 2, Dec 2026)

- WebFetch: Wikipedia List_of_colleges_and_universities_in_Pennsylvania (two offsets); List_of_colleges_and_universities_in_Pittsburgh; Category:Universities_and_colleges_in_Pittsburgh; Category:Defunct_universities_and_colleges_in_Pennsylvania; Avery_College
- Reddit: plain "reddit cmu ..." queries returned no Reddit URLs, so reddit counts are 0 (needs a human pass).
