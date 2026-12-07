# 03 · Academics and NCAA Eligibility

Covers tips 86-105. **Confirm every rule on ncaa.org / your Eligibility Center account** (see `00`).

## What is established (confirmed in the NCAA 2026-27 guide; full list in `09-requirements.md`)

- 16 NCAA core courses are required for D1 (English, math, science, social science, plus others). 
- Core GPA: **2.3 minimum for D1** (D2 2.2). Confirmed in the NCAA's 2026-27 guide.
- ACT/SAT are **not** required for NCAA eligibility any more, but individual schools may still want them for admission or scholarships.
- Not every class counts as a core course. **Only courses on your school's NCAA-approved list count.**

## Four-year core-course map (template)

| Subject | Needs (typical D1 count) | Notes |
|---|---|---|
| English | 4 | Honors where possible |
| Math | 3 (Algebra I or higher) | Take the hardest sequence you can pass |
| Natural/physical science | 2 (1 lab if offered) | |
| Additional English/math/science | 1 | |
| Social science | 2 | |
| Additional courses | 4 (any of the above, foreign language, philosophy) | |

Check with the counselor each semester that every course appears on the school's NCAA list.

## Academic calendar

| When | Do |
|---|---|
| Every semester | Print your core-course tracker, compare against NCAA list (tip 87) |
| Before 9th grade / 10th grade | Register Profile Page before 9th; move to Academic and Athletics Certification in 10th if D1/D2 recruit you (90) |
| Before the start of the 7th semester | **10 of 16 cores done, 7 in English/math/science** (confirmed rule; a needed course may be replaced or repeated for a higher grade before then) (88) |
| End of 10th and 11th grade | **Counselor uploads** official transcript to your Eligibility Center account; no test scores needed for eligibility (94) |
| Senior fall | Take any needed retake; FAFSA when it opens (104) |
| Apr 1 of senior year | Request amateurism certification (98) |
| After graduation | Final transcript with graduation date to NCAA |

## Rules of thumb

- Grade-point floor you set yourself: **3.0 core GPA minimum, 3.3+ target**. Higher unlocks Ivy/Patriot/service academies and merit aid (86, 97).
- Do not take credit-recovery or online courses until the counselor confirms they are NCAA-approved (91). Many are not.
- **Send transcripts the day a coach asks.** Keep PDFs on your phone (99).
- Learn the difference between school GPA and NCAA core GPA (103).
- Senior slide kills offers (101).
- Study blocks: a fixed 90-min block daily, phone away (102).
- Sit front-row, hand things in on time (95, 96).

## Test plan (tip 92-93, adjusted)

1. List target schools; check each for test-required, test-optional, or test-blind admission.
2. If any target (service academy, Ivy, Patriot, academic merit aid) needs it: plan **one** test in spring of junior year, one retake in summer or fall.
3. Otherwise skip. Spend the hours on film and lifting.

## Academic fit by tier

| Tier | Approx core GPA that keeps doors open |
|---|---|
| Ivy/Patriot/service academies | 3.7+ and strong rigor (and tests where required) |
| Power 4 / Group of 5 | NCAA qualifier plus school admission minimum, usually 2.5-3.2+ |
| FCS / D2 / D3 / NAIA | 3.0+ unlocks academic merit money |
| JUCO | Any qualifying route; JUCO is a path to restart eligibility |

## Troubleshooting academics

- Behind on cores: talk to counselor immediately; ask about approved summer courses and the NCAA approved list; consider a prep or extra year if needed.
- Core GPA under 2.3: academic-redshirt-type route or JUCO route; consult the Eligibility Center.
- Transferring schools mid-high-school: transcripts from each school are required; start the paperwork immediately.
- Homeschool/online school: check the NCAA's accepted-program list before enrolling.

See also `06` T8 (academic risk tree).

## Weekly grades and tutor plan (built into every weekly line)

Every week of every grade and position in `roadmap/<POS>.md`, the roadmap page and the combined page has a **Grades & tutor** block: a Sunday grade check, a tutor session, a rotating study habit, and the dated academic milestones above (progress reports, grade days, exam prep, transcript upload, the 10-of-16 count, senior-slide guard). Source: `tools/academics.js`.

**Tutor tier rule (a plan rule, assumption D, not an NCAA rule):**

| Class grade | Tutor |
|---|---|
| Under 3.0 (red) | 2 sessions a week plus teacher office hours |
| 3.0 to 3.29 (yellow) | 1 session a week |
| 3.3 or above (green) | None, except in the 2 weeks before an exam |
| Core GPA under 2.3 | Below the D1 minimum: counselor meeting that week and `06` T8 |

The school calendar in the weekly plan is an **assumption** (progress reports wk 6/15/25/36, grades wk 10/20/31/43, exams wk 18-19 and 40-42). Change the weeks in `tools/academics.js` to match your school, then rebuild with `node tools/build_site_data.js && node tools/build_combined.js && node tools/build_roadmap.js`.
