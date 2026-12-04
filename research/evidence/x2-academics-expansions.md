# x2-academics: expansions of 11 live academic prompts

Researched 2026-12-04 (overnight run). DB file: `research/db/x2-academics.json`. All objects are `status: proposed`, `gem: null`, and merge into the live prompt via `existingPrompt`.

Sources: CMU Schedule of Classes via `research/data/soc-courses.json` (every course answer: SOC courseDetails URL + cmucourses.com, both official), Undergraduate Program Finder, CMIST/LCAL/CEE/CoE minor pages, SCS/Heinz/Tepper/Dietrich/INI/III/Architecture/MSE/CoE-multidisciplinary/School of Music master's pages, cmu.edu centers list plus CoE, SCS, Dietrich, MCS, CyLab and ECE centre lists. Blocked or 404: coursecatalog.web.cmu.edu (certificate), cmu.edu/undergraduate-catalog (404), heinz.cmu.edu/research (login), Tepper and SCS centre URLs I guessed (404), Dietrich/MCS/CEE/drama graduate pages (404). Reddit not attempted (known blocked).

Validator note: `research-db.js validate` reports "needs exactly one scotty answer" for every object here. The brief says expansions carry no scotty (pipeline.js turns a scotty into tenured on merge anyway), so this is expected. "Name an academic department..." has no new answers and is left out of the db file (the validator rejects empty answer lists).

## Name a CMU major

id: `x2-majors`

**Inclusion rule.** An undergraduate major, additional major, BXA degree, or named BFA/B.S. concentration CMU offers now, per the Undergraduate Program Finder or college/department program pages; tracks within a major and minors do not count.

**Edge cases.**
- Program Finder (fetched 2026-12-04) tags Anthropology, Science Technology and Society, Environmental and Sustainability Studies and Arabic Studies as Minor only; they are live major answers AND live minor-prompt answers, so the major entries are flagged for removal.
- Korean Studies and Italian Studies appear on neither the Program Finder nor the LCAL minors/majors page; flagged for removal.
- Biological Sciences: Neuroscience Track is a track of Biological Sciences, not a separate answer.

**New answers** (4 verified, 0 not).

| Tier | Status | Answer | Main source | Date |
|---|---|---|---|---|
| tenured | verified | Applied Multilingual Studies | https://www.cmu.edu/admission/majors-programs/undergraduate-program-finder | 2026-12 |
| grad | verified | Mathematical and Statistical Sciences | https://www.cmu.edu/admission/majors-programs/undergraduate-program-finder | 2026-12 |
| tenured | verified | Social and Political History | https://www.cmu.edu/admission/majors-programs/undergraduate-program-finder | 2026-12 |
| tenured | verified | Biological Chemistry | https://www.cmu.edu/admission/majors-programs/undergraduate-program-finder | 2026-12 |

**Rejected.**
- Biological Sciences: Neuroscience Track: A track of the Biological Sciences major (Neuroscience already live).
- Accounting, Finance, Marketing Management, Strategic Management, Data Science, Digital Media Analytics and other Tepper/IS concentrations: Concentrations inside the Business Administration or Information Systems majors.
- Drawing, Painting, Printmaking and Photography; Sculpture, Installation and Site-Work; Electronic and Time-Based Media; Contextual Practice: Art BFA concentrations; Art is live. Could be added by a reviewer at tenured if Art concentrations should count like Drama options.

**Re-tier / fix suggestions for live answers.**
- Anthropology: tenured -> remove. Program Finder lists Anthropology as Minor only; it is also a live answer to 'Name a CMU minor that isn't also a major', so the two prompts contradict each other. (https://www.cmu.edu/admission/majors-programs/undergraduate-program-finder)
- Science, Technology, and Society: tenured -> remove. Program Finder: Minor only; live answer on the minor prompt. (https://www.cmu.edu/admission/majors-programs/undergraduate-program-finder)
- Environmental and Sustainability Studies: tenured -> remove. Program Finder and the CEE minors page: Minor only; live answer on the minor prompt. (Environmental Policy, also live, is the major.) (https://cee.engineering.cmu.edu/education/undergraduate/minors.html)
- Arabic Studies: tenured -> remove. Program Finder and LCAL minors page: Arabic Studies is a minor only; live answer on the minor prompt. (https://www.cmu.edu/dietrich/lcal/academics/undergraduate/minors.html)
- Korean Studies: tenured -> remove. Not on the Program Finder (major or minor) nor on the LCAL undergraduate page, which mentions Korea only as a study-abroad site. (https://www.cmu.edu/dietrich/lcal/academics/undergraduate/minors.html)
- Italian Studies: tenured -> remove. Not on the Program Finder (major or minor) nor on the LCAL undergraduate page. (https://www.cmu.edu/admission/majors-programs/undergraduate-program-finder)
- Global French Studies: tenured -> tenured. Alias fix, not a re-tier: the Program Finder now calls it 'French and Francophone Studies'; add that as an alias. (https://www.cmu.edu/admission/majors-programs/undergraduate-program-finder)
- Engineering and Arts: tenured -> tenured. Alias fix: the College of Engineering lists it as the additional major 'Engineering and Fine Arts'; add that alias. (https://engineering.cmu.edu/education/undergraduate-studies/curriculum/programs/index.html)

## Name a CMU minor that isn't also a major

id: `x2-minors`

**Inclusion rule.** An undergraduate minor CMU offers in 2026 that is not also offered as a major (Program Finder or the home department's page), and has no CMU bachelor's major or BFA option of essentially the same name.

**Edge cases.**
- CMIST lists six minors; International Relations and Political Science and Political Science, Security and Technology are also majors and do not count.
- Musicology: listed on the Program Finder but not on the School of Music minors page (re-checked 2026-12-04); kept single-source.
- IDeATe's older names 'Learning Media' and 'Entrepreneurship for Creative Industries' (still on the CoE page) are former names of Design for Learning and Innovation & Entrepreneurship; alias suggestions, not new answers.

**New answers** (2 verified, 1 not).

| Tier | Status | Answer | Main source | Date |
|---|---|---|---|---|
| tenured | verified | Military Strategy and International Relations | https://www.cmu.edu/cmist/academics/undergraduate-programs/minors.html | 2026-12 |
| grad | verified | Politics and Public Policy | https://www.cmu.edu/cmist/academics/undergraduate-programs/minors.html | 2026-12 |
| tenured | single-source | Musicology | https://www.cmu.edu/admission/majors-programs/undergraduate-program-finder | 2026-12 |

Not verified:
- Musicology: School of Music minors page (re-read 2026-12-04) lists Collaborative Piano, Conducting, Music Education, Music Technology, Music Theory and Music, not Musicology. Needs the catalogue to settle.

**Rejected.**
- International Relations and Political Science (minor): Also a major (International Relations and Politics).
- Political Science, Security and Technology (minor): Also a major.
- Music Technology, Music Theater: Matching majors exist (Music and Technology B.S.; Drama BFA Music Theatre); unchanged from round 2.
- Business Minor for Engineering: Variant of Business Administration, which is a major.
- Innovation, Entrepreneurship, and Economic Development: Named on the CoE programs page only; looks like an older name of the Innovation & Entrepreneurship minor. Not enough to call it a separate minor.

**Re-tier / fix suggestions for live answers.**
- Design for Learning: grad -> grad. Alias fix: the CoE programs page still calls it 'Learning Media'; add as alias. (https://engineering.cmu.edu/education/undergraduate-studies/curriculum/programs/index.html)
- Innovation and Entrepreneurship: upper -> upper. Alias fix: 'Entrepreneurship for Creative Industries' is its former IDeATe name (CoE page); add as alias. (https://engineering.cmu.edu/education/undergraduate-studies/curriculum/programs/index.html)

## Name a CMU master's degree program

id: `x2-masters`

**Inclusion rule.** A master's degree program CMU currently offers (any college or campus), by full name or the abbreviation students use; former names of the same program are aliases.

**Edge cases.**
- Variants (Advanced Study, Accelerated, Applied Study, Online, dual degree with E&TIM) score as their parent program.
- Department MS degrees in Engineering (MechE, MSE) now count as their own answers; the live list had only ECE.
- SCS lists both 'Master's in Privacy Engineering and AI Governance' and 'Master's in Privacy Technology and AI Governance'; treated as one answer (the S3D privacy master's) because no page separates them clearly.
- Heinz's MSAIL name is truncated on the programs page; kept single-source.

**New answers** (25 verified, 5 not).

| Tier | Status | Answer | Main source | Date |
|---|---|---|---|---|
| grad | verified | MS in Mechanical Engineering | https://issuu.com/cmuengineering/docs/meche-masters-handbook-2025-2026 | 2026-12 |
| tenured | verified | MS in Materials Science and Engineering | https://mse.engineering.cmu.edu/education/graduate/masters-programs/index.html | 2026-12 |
| grad | verified | Engineering and Technology Innovation Management | https://engineering.cmu.edu/education/graduate-studies/multidisciplinary-programs.html | 2026-12 |
| tenured | verified | Energy Science, Technology and Policy | https://engineering.cmu.edu/education/graduate-studies/multidisciplinary-programs.html | 2026-12 |
| tenured | verified | MS in Architecture-Engineering-Construction Management | https://www.architecture.cmu.edu/programs | 2026-12 |
| tenured | verified | MS in Building Performance and Diagnostics | https://www.architecture.cmu.edu/programs | 2026-12 |
| tenured | verified | MS in Regenerative and Sustainable Design | https://www.architecture.cmu.edu/programs | 2026-12 |
| tenured | verified | Master of Advanced Architectural Design | https://www.architecture.cmu.edu/programs | 2026-12 |
| tenured | verified | Master of Music | https://www.cmu.edu/cfa/music/programs/index.html | 2026-12 |
| tenured | verified | MS in Management | https://www.cmu.edu/tepper/programs/index.html | 2026-12 |
| tenured | verified | MS in Artificial Intelligence Systems Management | https://www.heinz.cmu.edu/programs/ | 2026-12 |
| tenured | verified | MS in Health Care Analytics and Information Technology | https://www.heinz.cmu.edu/programs/ | 2026-12 |
| tenured | single-source | MS in Technology and AI Leadership | https://www.heinz.cmu.edu/programs/ | 2026-12 |
| tenured | verified | Privacy Engineering and AI Governance | https://www.cs.cmu.edu/education/masters/ | 2026-12 |
| tenured | verified | MS in Applied Data Science | https://www.cmu.edu/dietrich/ | 2026-12 |
| tenured | verified | MA in Literary and Cultural Studies | https://www.cmu.edu/dietrich/ | 2026-12 |
| tenured | verified | MA in Rhetoric | https://www.cmu.edu/dietrich/ | 2026-12 |
| tenured | verified | MS in Information Technology Strategy | https://www.cmu.edu/dietrich/ | 2026-12 |
| tenured | verified | MS in Security, Technology, and International Relations | https://www.cmu.edu/dietrich/ | 2026-12 |
| tenured | verified | MA in Applied Linguistics and Second Language Acquisition | https://www.cmu.edu/dietrich/ | 2026-12 |
| tenured | verified | MA in Global Communication and Applied Translation | https://www.cmu.edu/dietrich/ | 2026-12 |
| tenured | verified | MA in Philosophy | https://www.cmu.edu/dietrich/ | 2026-12 |
| tenured | verified | MS in Logic, Computation and Methodology | https://www.cmu.edu/dietrich/ | 2026-12 |
| tenured | verified | MS in Data Analytics for Science | https://cmu.edu/mcs/grad/programs/ms-data-analytics | 2026-12 |
| tenured | verified | MS in Mobile and IoT Engineering | https://www.cmu.edu/ini/degrees/index.html | 2026-12 |
| tenured | verified | MS in Information Technology - Information Security | https://www.cmu.edu/ini/degrees/index.html | 2026-12 |
| tenured | single-source | MS in Biomedical Engineering | https://www.cmu.edu/graduate/academics/guide-to-graduate-degrees-and-programs/ | 2026-12 |
| tenured | single-source | MS in Chemical Engineering | https://www.cmu.edu/graduate/academics/guide-to-graduate-degrees-and-programs/ | 2026-12 |
| tenured | single-source | MS in Civil and Environmental Engineering | https://engineering.cmu.edu/education/graduate-studies/multidisciplinary-programs.html | 2026-12 |
| tenured | single-source | MS in Music and Technology | https://www.cmu.edu/cfa/music/programs/index.html | 2026-12 |

Not verified:
- MS in Technology and AI Leadership: Full official title not visible; confirm on the program page before shipping.
- MS in Biomedical Engineering: Real program, but I did not read a page that names it this session (BME/ChemE/CEE pages 404ed). Needs one official page.
- MS in Chemical Engineering: As MS in Biomedical Engineering.
- MS in Civil and Environmental Engineering: Only seen as half of a dual degree; needs the CEE graduate page.
- MS in Music and Technology: Page lists the graduate program but not its degree type.

**Rejected.**
- MIIAS (16-month MIIPS): A length variant of MIIPS, already live.
- MS AIE-IS / MSAIE-ME / MSAIE in MSE: Department variants of MS in AI Engineering, already live.
- Accelerated Master's Program (Architecture): A pathway, not a degree.
- MBA/CEE dual degree: Combination of two live or new degrees.
- Online Hybrid MBA: Format of the MBA, already live.

## Name a CMU ECE course (18-xxx)

id: `x2-ece-courses`

**Inclusion rule.** An undergraduate 18-xxx course (number below 18-600) that ran in Pittsburgh between Spring 2024 and Spring 2027 per the official Schedule of Classes; its 6xx/7xx twin numbers score as aliases. Generic shells (Undergraduate Projects, Co-op, Study Abroad, Special Topics) are excluded.

**Edge cases.**
- Undergrad/grad twins (18-422/18-622, 18-334/18-731, ...) are one answer with both numbers.
- Pure graduate courses (18-613 Foundations of Computer Systems, 18-652, 18-740, 18-645 How to Write Fast Code) fail the live rule (below 18-600) and are listed as rejected.
- Live alias fixes suggested: 18-661 for 18-461, 18-691 for 18-491, 18-610 for 18-410 Hacker Fab.

**New answers** (32 verified, 0 not).

| Tier | Status | Answer | Main source | Date |
|---|---|---|---|---|
| grad | verified | 18-422 Digital Integrated Circuit Design | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=18422&SEMESTER=F26 | Fall 2026 |
| grad | verified | 18-421 Analog Integrated Circuit Design | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=18421&SEMESTER=S27 | Spring 2027 |
| grad | verified | 18-460 Optimization | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=18460&SEMESTER=S27 | Spring 2027 |
| grad | verified | 18-462 Principles and Engineering Applications of AI | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=18462&SEMESTER=S27 | Spring 2027 |
| grad | verified | 18-334 Network Security | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=18334&SEMESTER=S27 | Spring 2027 |
| grad | verified | 18-335 Secure Software Systems | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=18335&SEMESTER=S27 | Spring 2027 |
| grad | verified | 18-351 Full-Stack Software Development for Engineers | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=18351&SEMESTER=S27 | Spring 2027 |
| grad | verified | 18-440 Autonomous Robotics I | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=18440&SEMESTER=S27 | Spring 2027 |
| grad | verified | 18-452 Wireless Networking and Applications | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=18452&SEMESTER=S26 | Spring 2026 |
| grad | verified | 18-372 Fundamental Electrical Power Systems | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=18372&SEMESTER=F26 | Fall 2026 |
| tenured | verified | 18-525 Advanced Digital Integrated Circuit Design | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=18525&SEMESTER=S27 | Spring 2027 |
| tenured | verified | 18-442 Autonomous Robotics II | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=18442&SEMESTER=F26 | Fall 2026 |
| tenured | verified | 18-340 Hardware Arithmetic for Machine Learning | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=18340&SEMESTER=F26 | Fall 2026 |
| tenured | verified | 18-427 Board-Level RF Systems for the Internet-of-Things | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=18427&SEMESTER=S27 | Spring 2027 |
| tenured | verified | 18-435 Real-World Usage of Cryptography in Distributed and AI Systems | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=18435&SEMESTER=S27 | Spring 2027 |
| tenured | verified | 18-465 Advanced Probability & Statistics for Engineers | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=18465&SEMESTER=S27 | Spring 2027 |
| tenured | verified | 18-475 Autonomous Control Systems | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=18475&SEMESTER=S27 | Spring 2027 |
| tenured | verified | 18-495 Speech Technology for Conversational AI | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=18495&SEMESTER=S27 | Spring 2027 |
| tenured | verified | 18-444 Embedded Machine Learning | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=18444&SEMESTER=S27 | Spring 2027 |
| tenured | verified | 18-412 Neural Technology: Sensing and Stimulation | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=18412&SEMESTER=S26 | Spring 2026 |
| tenured | verified | 18-416 Nano-Bio-Photonics | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=18416&SEMESTER=S27 | Spring 2027 |
| tenured | verified | 18-420 Design, Integration, and Tapeout of IoT Systems | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=18420&SEMESTER=F26 | Fall 2026 |
| tenured | verified | 18-428 Advanced IoT System Validation and Deployment | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=18428&SEMESTER=S27 | Spring 2027 |
| tenured | verified | 18-490 Electroacoustics | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=18490&SEMESTER=F26 | Fall 2026 |
| tenured | verified | 18-578 Mechatronic Design | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=18578&SEMESTER=S26 | Spring 2026 |
| tenured | verified | 18-244 Intro to ASIC and FPGA Chip Design | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=18244&SEMESTER=S27 | Spring 2027 |
| tenured | verified | 18-360 Deliberate Design: Mobility Technology | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=18360&SEMESTER=S27 | Spring 2027 |
| tenured | verified | 18-418 Micro/Nano Biomedical Devices | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=18418&SEMESTER=F26 | Fall 2026 |
| tenured | verified | 18-436 Browser Security | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=18436&SEMESTER=F25 | Fall 2025 |
| tenured | verified | 18-453 Introduction to XR Systems | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=18453&SEMESTER=F25 | Fall 2025 |
| tenured | verified | 18-474 Embedded Control Systems | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=18474&SEMESTER=F25 | Fall 2025 |
| tenured | verified | 18-395 Introduction to Computer Vision | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=18395&SEMESTER=F26 | Fall 2026 |

**Rejected.**
- 18-613 Foundations of Computer Systems: Graduate number (the 15-213 equivalent for master's students); the live rule is below 18-600. Would be grad tier if the rule is widened.
- 18-652 Foundations of Software Engineering, 18-740 Modern Computer Architecture, 18-645/18-646 How to Write Fast Code, 18-786 Introduction to Deep Learning: Graduate-only numbers.
- 18-580 Undergraduate Projects, 18-390 ECE Co-op, 18-448 Special Topics in Embedded Systems, 18-050/18-051 Study Abroad: Generic shells.

## Name a CMU math course (21-xxx)

id: `x2-math-courses`

**Inclusion rule.** An undergraduate 21-xxx Mathematical Sciences course (below 21-600) that ran in Pittsburgh between Spring 2024 and Spring 2027 per the official Schedule of Classes; generic shells (Reading and Research, Practicum, Study Abroad, 'Topics in ...' slots run once) excluded.

**Edge cases.**
- 21-266 is now titled 'Vector Calculus using Matrix Algebra' in the Schedule of Classes; suggest adding that alias to the live 21-266.
- The live 21-241 carries the alias 'Matrix Algebra', which is nearer the title of 21-240 Matrix Algebra with Applications; reviewer should consider moving it.
- 21-361 Introduction to Ordinary Differential Equations duplicates the live 21-261 title; not added.

**New answers** (27 verified, 0 not).

| Tier | Status | Answer | Main source | Date |
|---|---|---|---|---|
| upper | verified | 21-256 Multivariate Analysis | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=21256&SEMESTER=S27 | Spring 2027 |
| grad | verified | 21-240 Matrix Algebra with Applications | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=21240&SEMESTER=S27 | Spring 2027 |
| grad | verified | 21-111 Differential Calculus | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=21111&SEMESTER=S27 | Spring 2027 |
| grad | verified | 21-112 Integral Calculus | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=21112&SEMESTER=S27 | Spring 2027 |
| grad | verified | 21-108 Introduction to Mathematical Concepts | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=21108&SEMESTER=F26 | Fall 2026 |
| grad | verified | 21-090 Precalculus | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=21090&SEMESTER=F26 | Fall 2026 |
| grad | verified | 21-292 Operations Research I | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=21292&SEMESTER=S27 | Spring 2027 |
| grad | verified | 21-270 Introduction to Mathematical Finance | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=21270&SEMESTER=S27 | Spring 2027 |
| grad | verified | 21-370 Discrete Time Finance | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=21370&SEMESTER=F26 | Fall 2026 |
| tenured | verified | 21-420 Continuous-Time Finance | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=21420&SEMESTER=S27 | Spring 2027 |
| tenured | verified | 21-378 Mathematics of Fixed Income Markets | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=21378&SEMESTER=S27 | Spring 2027 |
| tenured | verified | 21-393 Operations Research II | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=21393&SEMESTER=F26 | Fall 2026 |
| tenured | verified | 21-102 Exploring Modern Mathematics | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=21102&SEMESTER=S27 | Spring 2027 |
| tenured | verified | 21-380 Introduction to Mathematical Modeling | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=21380&SEMESTER=S27 | Spring 2027 |
| tenured | verified | 21-410 Research Topics in Mathematical Sciences | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=21410&SEMESTER=S27 | Spring 2027 |
| tenured | verified | 21-236 Mathematical Studies Analysis II | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=21236&SEMESTER=S27 | Spring 2027 |
| tenured | verified | 21-238 Mathematical Studies Algebra II | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=21238&SEMESTER=S27 | Spring 2027 |
| tenured | verified | 21-329 Set Theory | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=21329&SEMESTER=S27 | Spring 2027 |
| tenured | verified | 21-374 Field Theory | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=21374&SEMESTER=S27 | Spring 2027 |
| tenured | verified | 21-312 Topics in Applied Mathematics: Differential Equations and Scientific Computing | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=21312&SEMESTER=S27 | Spring 2027 |
| tenured | verified | 21-360 Differential Geometry of Curves and Surfaces | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=21360&SEMESTER=S27 | Spring 2027 |
| tenured | verified | 21-371 Functions of a Complex Variable | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=21371&SEMESTER=F26 | Fall 2026 |
| tenured | verified | 21-441 Number Theory | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=21441&SEMESTER=S26 | Spring 2026 |
| tenured | verified | 21-321 Interactive Theorem Proving | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=21321&SEMESTER=F26 | Fall 2026 |
| tenured | verified | 21-326 Markov Chains: Theory, Simulation and Applications | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=21326&SEMESTER=S27 | Spring 2027 |
| tenured | verified | 21-344 Numerical Linear Algebra | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=21344&SEMESTER=S26 | Spring 2026 |
| tenured | verified | 21-425 Probability and Martingales | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=21425&SEMESTER=F26 | Fall 2026 |

**Rejected.**
- 21-599 Undergraduate Reading and Research, 21-590 Practicum, 21-050/051 Study Abroad: Generic shells.
- 21-315/316/317/318 Topics in ...: Topic slots that ran once.
- 21-361: Same title as live 21-261.

## Name a CMU statistics course (36-xxx)

id: `x2-stats-courses`

**Inclusion rule.** Any course with a 36- number that ran in Pittsburgh between Spring 2024 and Spring 2027 per the Schedule of Classes (graduate numbers included); undergrad/grad twins are one answer. Independent study, research, internship, practicum and seminar shells are excluded. Change from round 1: Special Topics courses that ran under the same subtitle in 2+ terms now count by their subtitle.

**Edge cases.**
- 36-46x/66x Special Topics with a stable subtitle (Sports Analytics, Statistical Machine Learning, Time Series, Text Analysis, ...) are counted; drop them if the reviewer keeps the round-1 exclusion.
- 36-757/36-758 Advanced Data Analysis I/II are one answer (the PhD ADA sequence); 36-650/36-750 Statistical Computing are one answer, scored by number only because the title belongs to live 36-350.
- 36-738/739/638/639 Statistical and Computational Foundations of Modern AI are one answer.

**New answers** (33 verified, 0 not).

| Tier | Status | Answer | Main source | Date |
|---|---|---|---|---|
| grad | verified | 36-462 Statistical Machine Learning | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=36462&SEMESTER=S27 | Spring 2027 |
| grad | verified | 36-460 Sports Analytics | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=36460&SEMESTER=S27 | Spring 2027 |
| grad | verified | 36-471 Time Series | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=36471&SEMESTER=S27 | Spring 2027 |
| grad | verified | 36-468 Text Analysis | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=36468&SEMESTER=F26 | Fall 2026 |
| grad | verified | 36-707 Regression Analysis | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=36707&SEMESTER=F26 | Fall 2026 |
| grad | verified | 36-709 Advanced Statistical Theory I | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=36709&SEMESTER=S27 | Spring 2027 |
| grad | verified | 36-757 Advanced Data Analysis | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=36757&SEMESTER=S27 | Spring 2027 |
| grad | verified | 36-750 Statistical Computing | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=36750&SEMESTER=F26 | Fall 2026 |
| tenured | verified | 36-466 Statistical Methods in Finance | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=36466&SEMESTER=F26 | Fall 2026 |
| tenured | verified | 36-461 Statistical Methods in Epidemiology | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=36461&SEMESTER=F26 | Fall 2026 |
| tenured | verified | 36-469 Statistical Genomics and High Dimensional Inference | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=36469&SEMESTER=S26 | Spring 2026 |
| tenured | verified | 36-473 Statistical Principles of Generative AI | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=36473&SEMESTER=F25 | Fall 2025 |
| tenured | verified | 36-474 Statistical Evaluation for AI | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=36474&SEMESTER=S27 | Spring 2027 |
| tenured | verified | 36-644 Applications of Real-World Data Science: A Capstone Experience | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=36644&SEMESTER=S27 | Spring 2027 |
| tenured | verified | 36-640 Probability & Statistics for Data Science | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=36640&SEMESTER=F26 | Fall 2026 |
| tenured | verified | 36-641 Gaining Insights through Statistical Modeling and Machine Learning | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=36641&SEMESTER=F26 | Fall 2026 |
| tenured | verified | 36-642 Telling Impactful Stories with Data Visualization | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=36642&SEMESTER=S27 | Spring 2027 |
| tenured | verified | 36-643 Introduction to Data Science Computing Workflows | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=36643&SEMESTER=S27 | Spring 2027 |
| tenured | verified | 36-613 Data Visualization | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=36613&SEMESTER=F26 | Fall 2026 |
| tenured | verified | 36-614 Data Engineering and Distributed Environments | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=36614&SEMESTER=F26 | Fall 2026 |
| tenured | verified | 36-615 Software for Large-Scale Data | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=36615&SEMESTER=S27 | Spring 2027 |
| tenured | verified | 36-617 Applied Linear Models | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=36617&SEMESTER=F26 | Fall 2026 |
| tenured | verified | 36-627 Modern Experimental Design | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=36627&SEMESTER=S27 | Spring 2027 |
| tenured | verified | 36-690 Data Science Consulting Capstone | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=36690&SEMESTER=S27 | Spring 2027 |
| tenured | verified | 36-731 Foundations of Causal Inference | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=36731&SEMESTER=F26 | Fall 2026 |
| tenured | verified | 36-732 Modern Causal Inference | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=36732&SEMESTER=F26 | Fall 2026 |
| tenured | verified | 36-738 Statistical and Computational Foundations of Modern AI | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=36738&SEMESTER=S27 | Spring 2027 |
| tenured | verified | 36-711 High Dimensional Probability and Applications | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=36711&SEMESTER=F26 | Fall 2026 |
| tenured | verified | 36-733 Advanced Statistical Learning Theory I | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=36733&SEMESTER=S26 | Spring 2026 |
| tenured | verified | 36-728 Statistical inverse problems with applications in the physical sciences | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=36728&SEMESTER=S27 | Spring 2027 |
| tenured | verified | 36-719 Topics in Experimental Design and Data Analysis for Neuroscience | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=36719&SEMESTER=F26 | Fall 2026 |
| tenured | verified | 36-198 Research Training: Writing in Statistics | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=36198&SEMESTER=S27 | Spring 2027 |
| tenured | verified | 36-611 Professional Skills for Statisticians | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=36611&SEMESTER=F26 | Fall 2026 |

**Rejected.**
- 36-795/495/295/695/395 Independent Study, 36-995 Reading and Research, 36-490/491/297/595 Undergraduate Research, 36-300 Internship, 36-996/997/998 seminar/practicum: Generic shells.
- 36-620/621 Advanced Methods I/II, 36-901 Pre-Research Seminar: Ran once / generic.

## Name a CMU Dietrich College course

id: `x2-dietrich-courses`

**Inclusion rule.** Any course numbered in a Dietrich College department (36, 65/66, 67, 73, 76, 79, 80, 82, 84, 85, 86, 88) that ran in Pittsburgh between Spring 2024 and Spring 2027 per the Schedule of Classes; generic titles (independent study, research, internships, theses, TA/RA-ships) excluded.

**Edge cases.**
- Big 36-xxx courses are added here too because the Dietrich prompt accepts them; only the largest (36-202, 36-225, 36-226, 36-218, 36-401) to keep the list Dietrich-flavoured.
- 76-278/82-278 Japanese Film and Literature is one answer.
- Course titles with a roman numeral that sit one letter from a live title (Elementary Spanish II vs I) score by number only.

**New answers** (63 verified, 0 not).

| Tier | Status | Answer | Main source | Date |
|---|---|---|---|---|
| upper | verified | 76-100 Reading and Writing in an Academic Context | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=76100&SEMESTER=F26 | Fall 2026 |
| upper | verified | 36-202 Methods for Statistics & Data Science | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=36202&SEMESTER=S27 | Spring 2027 |
| upper | verified | 36-225 Introduction to Probability Theory | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=36225&SEMESTER=S27 | Spring 2027 |
| upper | verified | 73-240 Intermediate Macroeconomics | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=73240&SEMESTER=S27 | Spring 2027 |
| grad | verified | 67-272 Application Design and Development | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=67272&SEMESTER=S27 | Spring 2027 |
| grad | verified | 36-226 Introduction to Statistical Inference | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=36226&SEMESTER=S27 | Spring 2027 |
| grad | verified | 36-218 Probability Theory for Computer Scientists | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=36218&SEMESTER=S27 | Spring 2027 |
| grad | verified | 36-401 Modern Regression | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=36401&SEMESTER=S27 | Spring 2027 |
| grad | verified | 73-104 Principles of Microeconomics Accelerated | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=73104&SEMESTER=F26 | Fall 2026 |
| grad | verified | 73-274 Econometrics I | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=73274&SEMESTER=S27 | Spring 2027 |
| grad | verified | 67-250 The Information Systems Milieux | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=67250&SEMESTER=S27 | Spring 2027 |
| grad | verified | 67-262 Database Design and Development | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=67262&SEMESTER=F26 | Fall 2026 |
| grad | verified | 67-373 Information Systems Consulting Project | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=67373&SEMESTER=S27 | Spring 2027 |
| grad | verified | 67-443 Mobile Application Design and Development | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=67443&SEMESTER=F26 | Fall 2026 |
| grad | verified | 67-364 Practical Data Science | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=67364&SEMESTER=S27 | Spring 2027 |
| grad | verified | 79-145 Genocide and Weapons of Mass Destruction | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=79145&SEMESTER=F26 | Fall 2026 |
| grad | verified | 79-160 Introduction to the History of Science | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=79160&SEMESTER=F26 | Fall 2026 |
| grad | verified | 80-130 Introduction to Ethics | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=80130&SEMESTER=S27 | Spring 2027 |
| grad | verified | 85-110 Cognitive Psychology | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=85110&SEMESTER=S27 | Spring 2027 |
| grad | verified | 85-150 Social Psychology | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=85150&SEMESTER=S27 | Spring 2027 |
| grad | verified | 85-130 Developmental Psychology | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=85130&SEMESTER=S27 | Spring 2027 |
| grad | verified | 85-170 Foundations of Brain and Behavior | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=85170&SEMESTER=S27 | Spring 2027 |
| grad | verified | 88-223 Decision Analysis | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=88223&SEMESTER=S27 | Spring 2027 |
| grad | verified | 88-302 Behavioral Decision Making | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=88302&SEMESTER=S27 | Spring 2027 |
| grad | verified | 84-226 International Relations | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=84226&SEMESTER=S27 | Spring 2027 |
| grad | verified | 82-131 Elementary Chinese I | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=82131&SEMESTER=S27 | Spring 2027 |
| grad | verified | 82-101 Elementary French I | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=82101&SEMESTER=S27 | Spring 2027 |
| grad | verified | 82-171 Elementary Japanese I | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=82171&SEMESTER=F26 | Fall 2026 |
| grad | verified | 82-121 Elementary German I | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=82121&SEMESTER=S27 | Spring 2027 |
| grad | verified | 82-151 Elementary Korean I | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=82151&SEMESTER=S27 | Spring 2027 |
| grad | verified | 82-142 Elementary Spanish II | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=82142&SEMESTER=S27 | Spring 2027 |
| grad | verified | 82-283 Language Diversity & Cultural Identity | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=82283&SEMESTER=S27 | Spring 2027 |
| grad | verified | 82-282 Interpreting Global Texts & Cultures | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=82282&SEMESTER=S27 | Spring 2027 |
| grad | verified | 66-236 Introduction to Environmental Ideas | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=66236&SEMESTER=S27 | Spring 2027 |
| grad | verified | 76-339 YouTube, TikTok, and Beyond: Understanding Online Video | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=76339&SEMESTER=S27 | Spring 2027 |
| grad | verified | 76-241 Introduction to Gender Studies | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=76241&SEMESTER=S27 | Spring 2027 |
| grad | verified | 76-239 Introduction to Film Studies | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=76239&SEMESTER=S27 | Spring 2027 |
| grad | verified | 76-269 Introduction to Screenwriting | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=76269&SEMESTER=S27 | Spring 2027 |
| tenured | verified | 76-221 Books You Should Have Read By Now | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=76221&SEMESTER=S27 | Spring 2027 |
| tenured | verified | 76-210 Banned Books | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=76210&SEMESTER=S27 | Spring 2027 |
| tenured | verified | 79-153 Ancient Rome: How Often Should You Think About It? | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=79153&SEMESTER=F26 | Fall 2026 |
| tenured | verified | 79-363 The Rise of Modern Golf, 1860 to Present | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=79363&SEMESTER=F26 | Fall 2026 |
| tenured | verified | 79-345 Roots of Rock & Roll | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=79345&SEMESTER=S27 | Spring 2027 |
| tenured | verified | 80-207 Philosophy & Literature: Tolkien, Lewis, and the Inklings | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=80207&SEMESTER=F26 | Fall 2026 |
| tenured | verified | 85-107 The Psychology of Video Games | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=85107&SEMESTER=F25 | Fall 2025 |
| tenured | verified | 88-230 Human Intelligence and Human Stupidity | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=88230&SEMESTER=F26 | Fall 2026 |
| tenured | verified | 73-354 Sports Economics | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=73354&SEMESTER=S27 | Spring 2027 |
| tenured | verified | 73-369 Islamic Economics | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=73369&SEMESTER=F26 | Fall 2026 |
| tenured | verified | 80-311 Undecidability and Incompleteness | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=80311&SEMESTER=S27 | Spring 2027 |
| tenured | verified | 80-310 Formal Logic | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=80310&SEMESTER=F26 | Fall 2026 |
| tenured | verified | 84-365 The Politics of Fake News and Misinformation | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=84365&SEMESTER=S27 | Spring 2027 |
| tenured | verified | 84-389 Terrorism and Insurgency | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=84389&SEMESTER=S27 | Spring 2027 |
| tenured | verified | 79-175 Moneyball Nation: Data in American Life | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=79175&SEMESTER=F26 | Fall 2026 |
| tenured | verified | 79-124 History of Indian Yoga and Meditation | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=79124&SEMESTER=S27 | Spring 2027 |
| tenured | verified | 66-221 Topics of Law: Introduction to Intellectual Property Law | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=66221&SEMESTER=S27 | Spring 2027 |
| tenured | verified | 76-390 Style | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=76390&SEMESTER=S27 | Spring 2027 |
| tenured | verified | 82-119 Arabic Calligraphy Culture & Skills | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=82119&SEMESTER=S27 | Spring 2027 |
| tenured | verified | 85-106 Animal Minds | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=85106&SEMESTER=S27 | Spring 2027 |
| tenured | verified | 80-101 Dangerous Ideas in Science and Society | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=80101&SEMESTER=S27 | Spring 2027 |
| tenured | verified | 79-189 Democracy and History: Thinking Beyond the Self | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=79189&SEMESTER=F26 | Fall 2026 |
| tenured | verified | 76-278 Japanese Film and Literature: The Art of Storytelling | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=76278&SEMESTER=S27 | Spring 2027 |
| tenured | verified | 88-275 Bubbles: Data Science for Human Minds | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=88275&SEMESTER=S27 | Spring 2027 |
| tenured | verified | 80-249 AI, Society, and Humanity | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=80249&SEMESTER=F26 | Fall 2026 |

**Rejected.**
- 66-310 Reflecting on Experiential Learning, 84-215 Tomorrow's Professionals, 66-400/402 seminars, 66-504/505 Senior Capstone: 1-3 unit administrative or capstone shells nobody would name.
- 80-486 RAship in Linguistics, 85-294 Teaching Assistantship: Generic.

## Name a Tepper or Heinz course

id: `x2-tepper-heinz-courses`

**Inclusion rule.** Any course numbered 70- (Tepper undergraduate), 45-/46- (Tepper graduate) or 90-/91-/92-/93-/94-/95- (Heinz College) that ran in Pittsburgh between Spring 2024 and Spring 2027 per the Schedule of Classes; generic titles excluded. Change from round 1: Tepper graduate numbers 45-/46- now count (the prompt says Tepper, not Tepper undergraduate).

**Edge cases.**
- Undergrad/grad twins (95-460/95-760, 94-431/94-834, 94-402/94-802, 95-499/95-799, 90-401/90-801) are one answer.
- Grad twins of live courses (94-813 Project Management, 94-854 Developing as a Leader, 94-801 Acting for Leadership, 95-866 Advanced Business Analytics) are alias suggestions for the live answers, not new answers.
- 45-895 Acting for Business I, 45-840 Negotiations and 70-204/70-304 Business Leadership Endeavor II/III score by number only: their titles sit one letter from live titles.

**New answers** (66 verified, 0 not).

| Tier | Status | Answer | Main source | Date |
|---|---|---|---|---|
| grad | verified | 70-101 Business Strategy Fundamentals | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=70101&SEMESTER=S27 | Spring 2027 |
| grad | verified | 70-204 Business Leadership Endeavor II | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=70204&SEMESTER=S27 | Spring 2027 |
| grad | verified | 70-304 Business Leadership Endeavor III | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=70304&SEMESTER=S27 | Spring 2027 |
| grad | verified | 70-495 Corporate Finance | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=70495&SEMESTER=S27 | Spring 2027 |
| grad | verified | 70-374 Data Mining & Business Analytics | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=70374&SEMESTER=S27 | Spring 2027 |
| grad | verified | 70-416 New Venture Creation | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=70416&SEMESTER=S27 | Spring 2027 |
| grad | verified | 70-443 Digital Marketing and Social Media Strategy | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=70443&SEMESTER=F26 | Fall 2026 |
| grad | verified | 70-452 Introduction to Product Management | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=70452&SEMESTER=S27 | Spring 2027 |
| grad | verified | 70-422 Managerial Accounting | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=70422&SEMESTER=F26 | Fall 2026 |
| grad | verified | 95-888 Data Focused Python | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=95888&SEMESTER=S27 | Spring 2027 |
| grad | verified | 94-800 Negotiation | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=94800&SEMESTER=S27 | Spring 2027 |
| grad | verified | 95-760 Decision Making Under Uncertainty | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=95760&SEMESTER=S27 | Spring 2027 |
| grad | verified | 90-718 Strategic Presentation Skills | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=90718&SEMESTER=F26 | Fall 2026 |
| grad | verified | 95-718 Professional Speaking | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=95718&SEMESTER=S26 | Spring 2026 |
| grad | verified | 94-700 Organizational Design & Implementation | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=94700&SEMESTER=F26 | Fall 2026 |
| grad | verified | 95-865 Unstructured Data Analytics | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=95865&SEMESTER=S27 | Spring 2027 |
| grad | verified | 95-703 Database Management | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=95703&SEMESTER=F26 | Fall 2026 |
| grad | verified | 94-870 Telling Stories with Data | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=94870&SEMESTER=S27 | Spring 2027 |
| grad | verified | 95-828 Machine Learning for Problem Solving | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=95828&SEMESTER=S27 | Spring 2027 |
| grad | verified | 95-891 Introduction to Artificial Intelligence | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=95891&SEMESTER=S27 | Spring 2027 |
| grad | verified | 94-834 Applied Econometrics I | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=94834&SEMESTER=S27 | Spring 2027 |
| grad | verified | 45-895 Acting for Business I | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=45895&SEMESTER=S27 | Spring 2027 |
| tenured | verified | 45-751 Optimization | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=45751&SEMESTER=S27 | Spring 2027 |
| tenured | verified | 45-770 Corporate Strategy | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=45770&SEMESTER=F26 | Fall 2026 |
| tenured | verified | 45-840 Negotiations | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=45840&SEMESTER=S27 | Spring 2027 |
| tenured | verified | 45-872 Technology Strategy | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=45872&SEMESTER=S27 | Spring 2027 |
| tenured | verified | 45-805 Lean Entrepreneurship | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=45805&SEMESTER=S27 | Spring 2027 |
| tenured | verified | 45-996 Corporate Startup Lab | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=45996&SEMESTER=S27 | Spring 2027 |
| tenured | verified | 45-905 Funding Early Stage Ventures | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=45905&SEMESTER=S27 | Spring 2027 |
| tenured | verified | 46-886 Machine Learning Fundamentals | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=46886&SEMESTER=S27 | Spring 2027 |
| tenured | verified | 46-945 Stochastic Calculus for Finance II | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=46945&SEMESTER=S27 | Spring 2027 |
| tenured | verified | 46-974 Financial Products and Markets | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=46974&SEMESTER=S27 | Spring 2027 |
| tenured | verified | 45-749 Leadership Immersion Workshop | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=45749&SEMESTER=S27 | Spring 2027 |
| tenured | verified | 70-387 Strategy for High-Tech Products and Services | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=70387&SEMESTER=S27 | Spring 2027 |
| tenured | verified | 70-342 Managing Across Cultures | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=70342&SEMESTER=S27 | Spring 2027 |
| tenured | verified | 70-341 Team Dynamics and Leadership | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=70341&SEMESTER=F26 | Fall 2026 |
| tenured | verified | 70-246 Innovation & Entrepreneurial Mindset | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=70246&SEMESTER=S27 | Spring 2027 |
| tenured | verified | 70-395 Funding Entrepreneurial Ventures | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=70395&SEMESTER=S27 | Spring 2027 |
| tenured | verified | 70-485 Brand Management | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=70485&SEMESTER=S27 | Spring 2027 |
| tenured | verified | 70-482 Pricing Strategy | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=70482&SEMESTER=S27 | Spring 2027 |
| tenured | verified | 70-497 Derivative Securities | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=70497&SEMESTER=F26 | Fall 2026 |
| tenured | verified | 70-428 Financial Statement Analysis | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=70428&SEMESTER=F26 | Fall 2026 |
| tenured | verified | 70-364 Business Law | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=70364&SEMESTER=S26 | Spring 2026 |
| tenured | verified | 70-115 Personal Finance Literacy and Management | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=70115&SEMESTER=S27 | Spring 2027 |
| tenured | verified | 70-234 China Today | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=70234&SEMESTER=S26 | Spring 2026 |
| tenured | verified | 70-399 Private Equity and Venture Capital | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=70399&SEMESTER=F26 | Fall 2026 |
| tenured | verified | 70-467 Machine Learning for Business Analytics | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=70467&SEMESTER=F26 | Fall 2026 |
| tenured | verified | 70-469 End to End Business Analytics | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=70469&SEMESTER=F26 | Fall 2026 |
| tenured | verified | 70-455 Data Management Fundamentals | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=70455&SEMESTER=F26 | Fall 2026 |
| tenured | verified | 95-483 Ethical Penetration Testing | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=95483&SEMESTER=S27 | Spring 2027 |
| tenured | verified | 94-408 Management Consulting | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=94408&SEMESTER=S27 | Spring 2027 |
| tenured | verified | 94-491 Lean Innovation Lab | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=94491&SEMESTER=S27 | Spring 2027 |
| tenured | verified | 95-422 Managing Digital Transformation | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=95422&SEMESTER=S27 | Spring 2027 |
| tenured | verified | 90-401 Media & Communication Design I | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=90401&SEMESTER=S27 | Spring 2027 |
| tenured | verified | 94-802 Geographic Information Systems | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=94802&SEMESTER=S27 | Spring 2027 |
| tenured | verified | 95-819 A/B Testing, Design and Analysis | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=95819&SEMESTER=S27 | Spring 2027 |
| tenured | verified | 95-874 Agile Methods | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=95874&SEMESTER=S27 | Spring 2027 |
| tenured | verified | 94-879 Fundamentals of Operationalizing AI | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=94879&SEMESTER=S27 | Spring 2027 |
| tenured | verified | 94-844 Generative AI Lab | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=94844&SEMESTER=S27 | Spring 2027 |
| tenured | verified | 95-702 Distributed Systems for Information Systems Management | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=95702&SEMESTER=S27 | Spring 2027 |
| tenured | verified | 95-799 Linux and Open Source | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=95799&SEMESTER=F26 | Fall 2026 |
| tenured | verified | 95-737 NoSQL Database Management | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=95737&SEMESTER=S27 | Spring 2027 |
| tenured | verified | 95-767 Cybersecurity for Artificial Intelligence & Machine Learning | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=95767&SEMESTER=S27 | Spring 2027 |
| tenured | verified | 95-844 Introduction to Cyber Intelligence | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=95844&SEMESTER=F26 | Fall 2026 |
| tenured | verified | 90-472 Health Policy | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=90472&SEMESTER=S27 | Spring 2027 |
| tenured | verified | 93-430 Technologies Transforming the Arts | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=93430&SEMESTER=F26 | Fall 2026 |

**Rejected.**
- 95-720 Information Systems Project: MISM capstone; kept out because 229 'sections' are per-team project slots. Reviewer may add at grad.
- 93-889/93-890 Capstone Management Project, 46-906/46-907 MSCF Business Communication: Program-internal shells.
- 45-822 Corporate Finance, 45-831 Pricing Strategy, 45-851 Data Mining: Same titles as the 70- versions added here.

**Re-tier / fix suggestions for live answers.**
- 94-413 Project Management: grad -> grad. Alias fix: add the graduate twin 94-813. (https://cmucourses.com/course/94-813)
- 94-401 Acting for Leadership and Communication: grad -> grad. Alias fix: add the graduate twin 94-801 (25 sections, every term). (https://cmucourses.com/course/94-801)
- 95-466 Advanced Business Analytics: grad -> grad. Alias fix: add the graduate twin 95-866. (https://cmucourses.com/course/95-866)
- 94-454 Developing as a Leader: grad -> grad. Alias fix: add the graduate twin 94-854. (https://cmucourses.com/course/94-854)

## Name a CMU College of Fine Arts course

id: `x2-cfa-courses`

**Inclusion rule.** Any course numbered 48 (Architecture), 51 (Design), 54 (Drama), 57 (Music), 60 (Art) or 62 (CFA interdisciplinary, incl. IDeATe and the glass studio) that ran in Pittsburgh between Spring 2024 and Spring 2027 per the Schedule of Classes; per-student lesson slots (Elective/Major Studio), recitals, juries and production-crew credits excluded.

**Edge cases.**
- 48-500 Advanced Option Studio and 48-510 Advanced Options Studio are one answer.
- Roman-numeral titles one letter from a live title score by number only.

**New answers** (62 verified, 0 not).

| Tier | Status | Answer | Main source | Date |
|---|---|---|---|---|
| upper | verified | 60-223 IDeATe: Introduction to Physical Computing | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=60223&SEMESTER=S27 | Spring 2027 |
| grad | verified | 48-105 Architecture Design Studio: Core 2 - Elements | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=48105&SEMESTER=S27 | Spring 2027 |
| grad | verified | 48-200 Architecture Design Studio: Core 3 - Tectonics | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=48200&SEMESTER=F26 | Fall 2026 |
| grad | verified | 48-205 Architecture Design Studio: Core 4 - Core Option Studios | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=48205&SEMESTER=S27 | Spring 2027 |
| grad | verified | 48-300 Architecture Design Studio: Core 5 - Ecologies | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=48300&SEMESTER=F26 | Fall 2026 |
| grad | verified | 48-305 Architecture Design Studio: Core 6 - Typologies | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=48305&SEMESTER=S27 | Spring 2027 |
| grad | verified | 48-400 Architecture Design Studio: Core 7 - Integrations | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=48400&SEMESTER=F26 | Fall 2026 |
| grad | verified | 48-510 Advanced Options Studio | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=48510&SEMESTER=S27 | Spring 2027 |
| grad | verified | 48-112 Digital Fabrication Skills | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=48112&SEMESTER=S27 | Spring 2027 |
| grad | verified | 48-240 History of World Architecture to 1900 I | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=48240&SEMESTER=S27 | Spring 2027 |
| grad | verified | 48-315 Environmental Systems: Climate & Energy in Buildings | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=48315&SEMESTER=F26 | Fall 2026 |
| grad | verified | 54-102 Acting I | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=54102&SEMESTER=S27 | Spring 2027 |
| grad | verified | 54-177 Foundations of Drama I | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=54177&SEMESTER=S27 | Spring 2027 |
| grad | verified | 54-281 Foundations of Drama II | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=54281&SEMESTER=S27 | Spring 2027 |
| grad | verified | 54-520 Acting for the Camera | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=54520&SEMESTER=S27 | Spring 2027 |
| grad | verified | 54-111 Theatre Process for Non-Majors | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=54111&SEMESTER=F26 | Fall 2026 |
| grad | verified | 54-192 Acting Ensemble for Non-Majors | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=54192&SEMESTER=F26 | Fall 2026 |
| grad | verified | 54-162 Introduction to Costume Design | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=54162&SEMESTER=S27 | Spring 2027 |
| grad | verified | 54-252 Introduction to Lighting Design | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=54252&SEMESTER=S27 | Spring 2027 |
| grad | verified | 54-330 Introduction to Stage Management | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=54330&SEMESTER=S27 | Spring 2027 |
| grad | verified | 57-152 Harmony I | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=57152&SEMESTER=F26 | Fall 2026 |
| grad | verified | 57-161 Eurhythmics I | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=57161&SEMESTER=F26 | Fall 2026 |
| grad | verified | 57-181 Solfege I | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=57181&SEMESTER=F26 | Fall 2026 |
| grad | verified | 57-191 Keyboard Studies I | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=57191&SEMESTER=F26 | Fall 2026 |
| grad | verified | 57-338 Sound Editing and Mastering | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=57338&SEMESTER=S27 | Spring 2027 |
| grad | verified | 57-347 Electronic and Computer Music | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=57347&SEMESTER=S27 | Spring 2027 |
| grad | verified | 57-438 Multitrack Recording | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=57438&SEMESTER=S27 | Spring 2027 |
| grad | verified | 57-480 History of Black American Music | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=57480&SEMESTER=S27 | Spring 2027 |
| grad | verified | 60-110 Foundations: Time-Based Media | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=60110&SEMESTER=F26 | Fall 2026 |
| grad | verified | 60-131 Foundations: Sculpture | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=60131&SEMESTER=F26 | Fall 2026 |
| grad | verified | 60-150 Foundations: Drawing | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=60150&SEMESTER=F26 | Fall 2026 |
| grad | verified | 60-120 Foundations: Digital Media | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=60120&SEMESTER=S27 | Spring 2027 |
| grad | verified | 60-170 Foundations: Paint/Print | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=60170&SEMESTER=S27 | Spring 2027 |
| grad | verified | 60-125 IDeATe: Introduction to 3D Animation Pipeline | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=60125&SEMESTER=F26 | Fall 2026 |
| grad | verified | 51-132 Introduction to Photo Design | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=51132&SEMESTER=S27 | Spring 2027 |
| grad | verified | 51-264 Product Design Fundamentals | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=51264&SEMESTER=S27 | Spring 2027 |
| grad | verified | 62-236 Kiln 1: Fusing and Casting | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=62236&SEMESTER=S27 | Spring 2027 |
| grad | verified | 62-256 Introduction to Coldworking | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=62256&SEMESTER=S27 | Spring 2027 |
| tenured | verified | 51-438 Letterpress/Screen-printing DIY Workshop | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=51438&SEMESTER=F26 | Fall 2026 |
| tenured | verified | 51-176 Design Studies: Futures | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=51176&SEMESTER=S27 | Spring 2027 |
| tenured | verified | 51-481 Senior Design Studio | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=51481&SEMESTER=F26 | Fall 2026 |
| tenured | verified | 54-264 Intro to Welding (MIG & TIG) | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=54264&SEMESTER=S27 | Spring 2027 |
| tenured | verified | 54-224 Tap II: Rhythmic Technique/Foundational to Complex | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=54224&SEMESTER=S27 | Spring 2027 |
| tenured | verified | 54-335 Auditioning for the Stage | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=54335&SEMESTER=S27 | Spring 2027 |
| tenured | verified | 57-402 Alexander Technique for Musicians | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=57402&SEMESTER=S27 | Spring 2027 |
| tenured | verified | 57-257 Orchestration I | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=57257&SEMESTER=F26 | Fall 2026 |
| tenured | verified | 57-332 Introduction to Conducting | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=57332&SEMESTER=F26 | Fall 2026 |
| tenured | verified | 57-213 Let's Dance | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=57213&SEMESTER=S27 | Spring 2027 |
| tenured | verified | 57-334 Fundamentals of Marching Band | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=57334&SEMESTER=F26 | Fall 2026 |
| tenured | verified | 57-304 Bagpipe Maintenance | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=57304&SEMESTER=F26 | Fall 2026 |
| tenured | verified | 57-307 Bagpipe Theory | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=57307&SEMESTER=F26 | Fall 2026 |
| tenured | verified | 57-299 Bagpipe and Drum Band | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=57299&SEMESTER=S27 | Spring 2027 |
| tenured | verified | 57-117 Chorus | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=57117&SEMESTER=S27 | Spring 2027 |
| tenured | verified | 62-469 Stained Glass 2: Introduction to Lead Came | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=62469&SEMESTER=S27 | Spring 2027 |
| tenured | verified | 62-462 Flame 2: Botanicals | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=62462&SEMESTER=S27 | Spring 2027 |
| tenured | verified | 62-252 Flame 1: Borosilicate Marbles | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=62252&SEMESTER=S27 | Spring 2027 |
| tenured | verified | 62-250 Introduction to Beadmaking | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=62250&SEMESTER=F26 | Fall 2026 |
| tenured | verified | 62-344 Introduction to Mosaics | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=62344&SEMESTER=F25 | Fall 2025 |
| tenured | verified | 62-168 The Infinite Roll: Cell Phone Photography | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=62168&SEMESTER=F26 | Fall 2026 |
| tenured | verified | 62-314 The Art of Personal Finance | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=62314&SEMESTER=F26 | Fall 2026 |
| tenured | verified | 62-478 IDeATe: digiTOOL | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=62478&SEMESTER=S27 | Spring 2027 |
| tenured | verified | 57-571 Music and Technology Project | https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=57571&SEMESTER=S27 | Spring 2027 |

**Rejected.**
- 57-120/121/125... Elective Studio (Piano, Voice, Violin, ...): Per-student lesson slots, excluded by the rule even though many non-majors take them.
- 57-496 to 57-499 BXA Studio: Lesson slots.
- 54-152 Stage and Shop Craft: Same title as live 54-151.
- 54-312/412 Rehearsal and Performance: Production credit.

## Name an academic department, school, or institute at CMU

id: `x2-departments`

**Inclusion rule.** A current degree-granting academic department, school or institute inside one of CMU's seven colleges, per official college pages; colleges, research centers and non-degree institutes do not count; former names score as aliases.

**Edge cases.**
- Checked against the SOC department list (every course prefix 02-95), cmu.edu/research, SCS, CoE, Dietrich, MCS, CFA and Heinz pages: every degree-granting unit is already live. The set is complete.
- ROTC units (Naval Science 32-, Military Science, Aerospace Studies) and Physical Education (69-) teach courses but grant no degrees.
- Dietrich's Information Systems (67-) and Economics (73-) are programs, not departments (unchanged ruling).

**No new answers.** The set is complete.

**Rejected.**
- Department of Naval Science / Military Science / Aerospace Studies (ROTC): Teach for-credit courses but grant no degree.
- Physical Education: Course unit (69-), no degree.
- Information Systems program, Undergraduate Economics Program, BXA Intercollege Degree Programs: Degree programs, not departments (round-2 ruling).
- IDeATe, CMU-Africa, CMU-Qatar, Silicon Valley: Network or campuses, not departments.

## Name a CMU research center, lab, or institute (not an academic department)

id: `x2-research-centers`

**Inclusion rule.** A current CMU research center, institute, initiative or named lab (including joint centers CMU leads or co-runs) that is not a degree-granting academic department, as listed on an official CMU centers page; partner-led national institutes where CMU is one member are excluded.

**Edge cases.**
- National AI institutes led elsewhere (AI-CARING, AI-EDGE, AIIRA) are excluded; ICARM is hosted at CMU and counts.
- Research groups count only when an official centers page lists them by name (Carnegie Mellon Database Group, Delphi Group, CUPS).
- GM-CM CRL (ECE page) is left out because the page never expands the name.

**New answers** (54 verified, 1 not).

| Tier | Status | Answer | Main source | Date |
|---|---|---|---|---|
| grad | verified | CyLab Usable Privacy and Security Laboratory | https://www.cylab.cmu.edu/research/centers/index.html | 2026-12 |
| grad | verified | Delphi Group | https://www.cs.cmu.edu/research/institutes-centers | 2026-12 |
| grad | verified | Carnegie Mellon Database Group | https://www.cs.cmu.edu/research/institutes-centers | 2026-12 |
| grad | verified | Intercultural Communication Center | https://www.cmu.edu/research/centers-and-institutes.html | 2026-12 |
| tenured | verified | Humanities Center | https://www.cmu.edu/dietrich/about/research/research-centers/index.html | 2026-12 |
| tenured | verified | Center for African American Urban Studies and the Economy | https://www.cmu.edu/dietrich/about/research/research-centers/index.html | 2026-12 |
| tenured | verified | Center for Informed Democracy and Social-cybersecurity | https://www.cmu.edu/dietrich/about/research/research-centers/index.html | 2026-12 |
| tenured | verified | Center for Machine Learning and Health | https://www.cs.cmu.edu/research/institutes-centers | 2026-12 |
| tenured | verified | CMU Foundation and Language Model Center | https://www.cs.cmu.edu/research/institutes-centers | 2026-12 |
| tenured | verified | Institute for Computer-Aided Reasoning in Mathematics | https://www.cs.cmu.edu/research/institutes-centers | 2026-12 |
| tenured | verified | Extended Reality Technology Center | https://www.cs.cmu.edu/research/institutes-centers | 2026-12 |
| tenured | verified | Center for Transformational Play | https://www.cs.cmu.edu/research/institutes-centers | 2026-12 |
| tenured | verified | WebAssembly Research Center | https://www.cs.cmu.edu/research/institutes-centers | 2026-12 |
| tenured | verified | Center for AI-Driven Biomedical Research | https://www.cs.cmu.edu/research/institutes-centers | 2026-12 |
| tenured | verified | Center for Innovation in Health | https://www.cs.cmu.edu/research/institutes-centers | 2026-12 |
| tenured | verified | Responsible AI Initiative | https://www.cs.cmu.edu/research/institutes-centers | 2026-12 |
| tenured | verified | Robotics, Embodied AI and Learning | https://www.cs.cmu.edu/research/institutes-centers | 2026-12 |
| tenured | verified | CMU-Amazon AI Innovation Hub | https://www.cs.cmu.edu/research/institutes-centers | 2026-12 |
| tenured | verified | Carnegie Mellon-Teleperformance AI-Human Research Center | https://www.cs.cmu.edu/research/institutes-centers | 2026-12 |
| tenured | verified | AI Science Foundry | https://www.cmu.edu/research/centers-and-institutes.html | 2026-12 |
| tenured | verified | Carnegie Bosch Institute | https://engineering.cmu.edu/research/centers.html | 2026-12 |
| tenured | verified | Carnegie Mellon Electricity Industry Center | https://engineering.cmu.edu/research/centers.html | 2026-12 |
| tenured | verified | Center for Advanced Process Decision-making | https://engineering.cmu.edu/research/centers.html | 2026-12 |
| tenured | verified | Center for Climate and Energy Decision Making | https://engineering.cmu.edu/research/centers.html | 2026-12 |
| tenured | verified | Center for Iron and Steelmaking Research | https://engineering.cmu.edu/research/centers.html | 2026-12 |
| tenured | verified | Data Storage Systems Center | https://engineering.cmu.edu/research/centers.html | 2026-12 |
| tenured | verified | Next Manufacturing Center | https://engineering.cmu.edu/research/centers.html | 2026-12 |
| tenured | verified | Safety21 | https://engineering.cmu.edu/research/centers.html | 2026-12 |
| tenured | verified | Center for Quantum Computing and Information Technologies | https://engineering.cmu.edu/research/centers.html | 2026-12 |
| tenured | verified | Center for Engineering and Resilience for Climate Adaptation | https://engineering.cmu.edu/research/centers.html | 2026-12 |
| tenured | verified | Mobility Data and Analytics Center | https://engineering.cmu.edu/research/centers.html | 2026-12 |
| tenured | verified | Bioengineered Organs Initiative | https://engineering.cmu.edu/research/centers.html | 2026-12 |
| tenured | verified | Human+AI Design Initiative | https://engineering.cmu.edu/research/centers.html | 2026-12 |
| tenured | verified | CONIX Research Center | https://www.ece.cmu.edu/research/centers.html | 2026-12 |
| tenured | verified | CyLab Biometrics Center | https://www.cylab.cmu.edu/research/centers/index.html | 2026-12 |
| tenured | verified | Collaboratory Against Hate | https://www.cylab.cmu.edu/research/centers/index.html | 2026-12 |
| tenured | verified | Center for Nonlinear Analysis | https://www.cmu.edu/mcs/research/index.html | 2026-12 |
| tenured | verified | Center for Nucleic Acids Science and Technology | https://www.cmu.edu/mcs/research/index.html | 2026-12 |
| tenured | verified | Center for Computational Finance | https://www.cmu.edu/mcs/research/index.html | 2026-12 |
| tenured | verified | Institute for Green Science | https://www.cmu.edu/mcs/research/index.html | 2026-12 |
| tenured | verified | Center for Macromolecular Engineering | https://www.cmu.edu/mcs/research/index.html | 2026-12 |
| tenured | verified | Center for Advanced Biological Imaging Solutions | https://www.cmu.edu/mcs/research/index.html | 2026-12 |
| tenured | verified | Center for Molecular Analysis | https://www.cmu.edu/mcs/research/index.html | 2026-12 |
| tenured | verified | Center for Applied Research on Targeted Violence | https://www.cmu.edu/dietrich/about/research/research-centers/index.html | 2026-12 |
| tenured | verified | Center for the Arts in Society | https://www.cmu.edu/dietrich/about/research/research-centers/index.html | 2026-12 |
| tenured | verified | Center for Black European Studies and the Atlantic | https://www.cmu.edu/dietrich/about/research/research-centers/index.html | 2026-12 |
| tenured | verified | Center for Formal Epistemology | https://www.cmu.edu/dietrich/about/research/research-centers/index.html | 2026-12 |
| tenured | verified | Center for Human Rights Science | https://www.cmu.edu/dietrich/about/research/research-centers/index.html | 2026-12 |
| tenured | verified | Center for Risk Perception and Communication | https://www.cmu.edu/dietrich/about/research/research-centers/index.html | 2026-12 |
| tenured | verified | Center for Shared Prosperity | https://www.cmu.edu/dietrich/about/research/research-centers/index.html | 2026-12 |
| tenured | verified | CMU-Pitt BRIDGE Center | https://www.cmu.edu/dietrich/about/research/research-centers/index.html | 2026-12 |
| tenured | verified | Computational Humanities Initiative | https://www.cmu.edu/dietrich/about/research/research-centers/index.html | 2026-12 |
| tenured | verified | Institute for Complex Social Dynamics | https://www.cmu.edu/dietrich/about/research/research-centers/index.html | 2026-12 |
| tenured | verified | Statistical Methods for the Physical Sciences Research Center | https://www.cmu.edu/dietrich/about/research/research-centers/index.html | 2026-12 |
| tenured | single-source | Catalyst | https://www.cs.cmu.edu/research/institutes-centers | 2026-12 |

Not verified:
- Catalyst: Name is generic and the page gives no description I could confirm; check what it is before shipping.

**Rejected.**
- AI-CARING, AI-EDGE, AIIRA: NSF AI institutes led by other universities; CMU is a partner.
- GM-CM CRL: Name not expanded on the page.
- Defect Engineering MURI, SSyMBioTIC Biohybrid MURI, Center for Data-driven Material Design..., Center for Software-defined Nanosatellite Constellations: Real (CoE list) but grant-named projects nobody would type; reviewer may add.
- LCAL Studio and Humanities Commons, AI at Dietrich College, Industry Affiliates Program: Spaces or programs rather than research centers.
- Morphing Matter Lab: Moved with its director to UC Berkeley; not current.
- Integrated Innovation Institute, Robotics Institute, HCII: Academic departments (other prompt).

## Web searches used: 7 of 22

1. Carnegie Mellon undergraduate catalog minors list
2. CoE master's (E&TIM, EST&P, MechE)
3. MS in Data Analytics for Science
4. SCS research centers list
5. 21-256 Multivariate Analysis
6. 60-223 Physical Computing
7. 67-272 Application Design and Development
