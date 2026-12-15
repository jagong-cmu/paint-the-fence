# x9 careers taxonomy (internships, recruiting, jobs, money, post-grad)

Source: r/cmu posts/comments since 2020, CMU Sidechat, captured Instagram/LinkedIn, The Tartan archive,
plus cmu.edu (CPDC, FSO/URSD, OIE, MSCF), news. Db file: `research/db/x9-careers.json` (ids `x9-careers-*`).

Legend: **[PROMPT]** new prompt · **[EXP]** expansion of a live prompt · [dropped: reason] · [inside X] folded into another prompt

## 1. Getting the job (recruiting)
- 1.1 Career center (CPDC)
  - Offices and services: Advising Center, career consultants, drop-ins, Interview Center, Career Closet, resume review, mock interviews **[PROMPT] Name a CMU career-center resource or recruiting event** (gem: Career Closet)
  - Programs: Engage Early, Career Launch, CareerEdge, Olitsky Program, Career Champions, Student Career Sponsors [inside career-center]
  - Data: First Destination dashboard, internship dashboard [inside career-center]
  - Hiring & Offer Policy (exploding offers) [inside recruiting-term]
- 1.2 Career fairs and events
  - TOC (now STEM Career Fair), BOC, EOC, MBA Career Fair, UEA startup fair, info sessions, tech talks, on-campus interviewing [inside career-center]
  - "TOC line" culture, recruiter pitch, QR-code brush-off (Sidechat) [dropped as its own prompt: too thin, folded]
  - Career-fair swag: shirts, stickers, socks, bottles, totes, plushies [dropped: not CMU-specific and no well-sourced gem; list drafted then cut]
- 1.3 Platforms and prep
  - Job boards: Handshake, LinkedIn, Indeed, Glassdoor, Wellfound, Work at a Startup, Simplify, Pitt CSC repo **[PROMPT] Name a website, app or book for job hunting or interview prep** (gem: Pitt CSC internship repo)
  - Prep: LeetCode, NeetCode, Blind 75, CTCI, HackerRank/CodeSignal OAs, Green Book, Zetamac, WSO/M&I [inside job-site]
  - Applicant portals: Workday (Sidechat joke), Greenhouse, HireVue [inside job-site]
- 1.4 The process and its vocabulary
  - Stages: OA, phone screen, technical/behavioral, onsite, superday, final round, team matching, hiring committee, bar raiser **[PROMPT] Name a job-recruiting or interview term** (gem: Bar raiser)
  - Formats by industry: case/fit (consulting), market-making game and brainteasers (quant), system design (full-time SWE) [inside recruiting-term]
  - Outcomes: return offer ("RO"), ghosting, rejection email, reneging, exploding offer [inside recruiting-term]
  - Freshman/sophomore programs: Google STEP, Microsoft Explore, Jane Street Insight, Palantir Accelerate, NVIDIA Igniting, Danaher Jump, UberStar [dropped: CS-only, small closed set; Danaher/Uber used in recruiter expansion]
- 1.5 Résumé and profile
  - Sections and conventions: education, experience, projects, skills, GPA/QPA, relevant coursework, one page, ATS, Overleaf, Jake's Resume **[PROMPT] Name a section, term or template on a student's resume** (gem: QPA)
  - LinkedIn: features (Open to Work, endorsements, InMail, Premium, Top Voice) and genre ("excited to announce", humbled, broetry) **[PROMPT] Name a LinkedIn feature, phrase or cliché** (gem: Broetry)
- 1.6 International students' work rules
  - CPT, OPT, STEM OPT, H-1B (lottery), cap-gap, F-1, I-20, OIE, EAD, SEVIS, 20-hour limit, O-1/L-1/TN/J-1/H-4, PERM/EB-2 **[PROMPT] Name a work-visa or work-permission term international students deal with** (gem: Cap-gap). Flag: international-student heavy, but ~100+ r/cmu threads; reviewer should judge single-group risk.

## 2. Who hires
- 2.1 General recruiters: live prompt "Name a company that recruits CMU students" **[EXP]** +20 (Uber, Adobe, Bloomberg, Cisco, Airbnb, Snowflake, Danaher, Pixar...)
- 2.2 Quant/trading: Jane Street, Citadel, HRT, Two Sigma, SIG, Optiver, Jump, IMC, DE Shaw, Five Rings... **[PROMPT] Name a quant or trading firm CMU students intern at** (gem: Quantbot Technologies, which named a classroom for CMU's MSCF)
  - "Quant Tejas"/"QuantYB" Sidechat personas [dropped: private individuals]
- 2.3 Big tech / FAANG [dropped: duplicate of live recruiter prompt]
- 2.4 AI labs and AI startups: OpenAI, Anthropic, DeepMind, Meta AI, xAI, Skild AI, Gray Swan... **[PROMPT] Name an AI lab or AI company CMU students want to work at** (gem: Gray Swan AI)
- 2.5 Pittsburgh tech/robotics offices: Google Bakery Square, Duolingo, Aurora, Uber ATG, Argo, Motional, Skild, Astrobotic, 4moms **[PROMPT, pgh] Name a tech or robotics company with an office in Pittsburgh (past or present)** (gem: 4moms)
- 2.6 Defense, labs, government: Lockheed, Palantir, Anduril, SEI, NASA/JPL, Sandia, Lincoln Lab, Bettis, NETL **[PROMPT] Name a defense company, national lab or government agency that hires CMU grads** (gem: Army AI Task Force at NREC)
  - Sidechat defense-contractor discourse at TOC [inside defense-gov]
- 2.7 Banks and consulting (Goldman, JPM, MBB, Big 4, boutiques) [dropped: single-group (Tepper/finance clubs) and thin corpus; MBB/banks already on live recruiter prompt]
- 2.8 Startups and entrepreneurship (Swartz Center, Project Olympus, McGinnis Venture Competition, AlphaLab, Innovation Works) [dropped: under 16 well-sourced answers; overlaps live business/startup club prompt]
- 2.9 Founder alumni / alumni companies [dropped: duplicates of live prompts]

## 3. The job itself
- 3.1 Titles: SWE, PM, quant trader/researcher/dev, MLE, data scientist, FDE, strat, consultant, IB analyst, actor, architect **[PROMPT] Name a job title CMU grads take** (gem: Strat)
  - Levels (L3/L4/E5, SDE I/II) [dropped: digits never typo-forgiven; single-group]
- 3.2 Money: base, signing bonus, RSUs, TC, relocation, housing stipend, vesting, cliff, refreshers, clawback, non-compete **[PROMPT] Name a part of a job offer or a salary-negotiation term** (gem: Garden leave)
  - Salary numbers / "$600k quant return offer" flexes [dropped: not a closed list]
- 3.3 Intern life: intern bars in NYC, intern housing, midpoint feedback, intern projects, return-offer anxiety (Sidechat) [dropped: open-ended; housing folded into offer-term]
- 3.4 Where they live: NYC, SF, Seattle, Pittsburgh, Bay Area, Chicago, Kirkland **[PROMPT] Name a city CMU grads move to after graduation** (gem: Kirkland, single-source; see notes)

## 4. On-campus work and research
- 4.1 Campus jobs: TA, CA/RA, dining, research assistant, tour guide, desk, help desk, OC, SI leader, mailroom, Drama usher **[PROMPT] Name an on-campus job CMU students hold** (gem: Usher, two r/cmu alumni comments)
  - TA life (OH queue, grading, TA applications) [dropped here: academics domain]
- 4.2 Research positions and grants: SURF, SURG, SURA, ISURF, HURAY, Meeting of the Minds, RISS, REU [folded into fellowship prompt; Meeting of the Minds/RISS left to academics/research owners]
- 4.3 Fellowships and scholarships: Fulbright, Goldwater, Rhodes, Marshall, Truman, Churchill, Gates Cambridge, Hertz, NSF GRFP, Schwarzman, Boren, CLS, Soros, CMU awards (Jennings, ACS Scholar, Max Kade, Corrigan) **[PROMPT] Name a fellowship, scholarship or research grant CMU undergrads win** (gem: "Wrong-Way" Corrigan Travel Fellowship)
  - Department prizes (Adamson awards, drama acting awards) [dropped: single-group]

## 5. After graduation
- 5.1 Grad school destinations: MIT, Stanford, CMU, Berkeley, Pitt Med, Oxford/Cambridge, Tsinghua **[PROMPT] Name a university CMU grads go to for grad, med or law school** (gem: Tsinghua University). Flag: least CMU-specific of the set.
- 5.2 Non-job paths: PhD, 5th-year master's, med/law school, gap year, startup, TFA, Peace Corps, ROTC commission, Broadway, Fifth Year Scholars **[PROMPT] Name something CMU grads do right after graduation besides a full-time job** (gem: Fifth Year Scholars)
- 5.3 The "CS job market" discourse: layoffs, cooked, AI taking jobs, hiring freeze, saturated, rescinded offers, permanent underclass, vibe coding, Section 174 **[PROMPT] Name a word or phrase from the "CS job market" discourse** (gem: Section 174)

## Rejected candidates (answers)
- Goldman Sachs, JPMorgan, Morgan Stanley on the quant prompt: banks, not quant/trading firms.
- Swag prompt (all answers) cut with the prompt.
- "Quant Tejas", "QuantYB" etc.: Sidechat nicknames of private students.
