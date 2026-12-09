# D1 High School Football Playbook

A complete, position-by-position plan for taking a high school player to college football, built on a 150-tip framework (physical, technique, film, academics, recruiting, lifestyle).

**Built:** December 2026. Rules change yearly. Read `00-verify-first.md` before acting on any date or rule.

## How to use this

1. Find your **grad year** in `01-timeline.md` and do the "This month" box.
2. Read your **position file** in `positions/`.
3. Work the shared tracks: `02-physical-nutrition.md`, `03-academics-eligibility.md`, `04-film-measurables.md`, `05-recruiting-outreach.md`.
4. When a decision shows up (offer, no offer, injury, portal, commit), open `06-decision-trees.md`.
5. Log everything in `trackers/` (CSV templates) so the probability model in `05` gets calibrated on YOUR real replies.

## Files

| File | What it is |
|---|---|
| `00-verify-first.md` | What is confirmed, what is my estimate, what you must check yourself, and where |
| `01-timeline.md` | Freshman to signing day, plus "where is each class today" |
| `02-physical-nutrition.md` | Training blocks, testing, injury prevention, food, sleep |
| `03-academics-eligibility.md` | NCAA core courses, GPA, Eligibility Center, calendar |
| `04-film-measurables.md` | Highlight and full-game film, testing events, profiles |
| `05-recruiting-outreach.md` | Who to contact, when, what to say, probability model |
| `06-decision-trees.md` | Troubleshooting trees for every major decision |
| `07-tip-index.md` | Where each of the 150 tips lives in this playbook |
| `08-probabilities.md` | Researched probability map with a confidence label on every number |
| `09-requirements.md` | Every requirement: must-do (with deadlines), just-know, and don't-need; official 2026-27 calendars |
| `10-calculator-and-honest-odds.md` | The calculator, week-by-week ranges, and why 75-95% comes from offers, not a plan |
| `11-camps-and-resources.md` | Camp types, whether camps are worth the money, what to spend on instead, exact camp timing |
| `12-what-makes-a-good-player.md` | Every piece of being a good player at each position, with a 1-5 rating tracker (`trackers/skills.csv`) |
| `13-coaches-guide.md` | Coaches: coverage map for items 1-15, load management, film audit, vouching, tier placement, core-course audit, outreach template, staff time-saver |
| `14-players-guide.md` | Players: items 16-30, laser vs hand timing, tape, camp day, self-film grading, supplements, profile, visit questions |
| `15-parents-guide.md` | Parents: items 31-40, roles, budget, aid, offer types, home habits, eligibility checklist, red flags |
| `16-position-fit-and-moves.md` | Where to start and when to change positions, using height, wingspan and athletic metrics (`node tools/posfit.js`) |
| `calculator/index.html` | **D1 probability calculator** (open in a browser; works offline) |
| `ROADMAP.md` + `roadmap/<POS>.md` | **Start here for execution:** week-by-week checklists, test-week scorecards and pace targets for all 11 positions |
| `site/` | The roadmap as an interactive web page (`index.html` + `roadmap-data.json`; rebuild data with `node tools/build_site_data.js`) |
| `site/terminal/` | **Playbook Terminal**: the roadmap and guides rebuilt in the Gridiron ledger design (estimator with the under-50% diagnosis, weekly ledger, tools + guides, roster, printable coach sheets (weekly, quarterly, where to look)). Source `site/terminal.src.html`, `terminal.css`, `terminal_app.js`; rebuild with `node tools/build_site_data.js && node tools/build_manual.js && node tools/build_terminal.js`. Reference design in `site/reference/` |
| `site/combined/` | **Calculator + roadmap on one page** (source `site/combined.src.html`; rebuild with `node tools/build_site_data.js && node tools/build_combined.js`) |
| `simulation/` | `simulate_cohort.py` (100 ninth graders, with vs without playbook), `simulate_tier.py` (adds school tier and varsity production, report in `REPORT_TIER.md`), `ablate_playbook.py` (which playbook component the calculator under-predicts; `REPORT_ABLATION.md`), `fit_prodtier.py` (fits the tier multipliers and production effect from a real player CSV; `--demo` tests it on synthetic data), `weekly_sim.py` (one player week by week: `PlayerState` + `SIM` config, tier odds and weekly bottleneck over N runs). Stress tests of the playbook's assumptions, not forecasts |
| `weekly/` | Week-by-week metric ranges, 208 weeks per position (CSV) |
| `tools/` | `funnel.py` (outreach calibrator), `gen_weekly.js`, `build_calculator.js`, `gate_table.js` |
| `positions/` | QB, RB, WR, TE, OL, DL, LB, DB, K-P-LS |
| `trackers/` | CSV templates: school targets, contact log, testing, academics |

## Honest framing

- The odds are long. NCAA research: **7.5%** of high school football players play at any NCAA level and **3.0%** at Division I (2022-23 data). See `08`. The plan is built so every path (FBS, FCS, D2, D3, NAIA, JUCO, prep) is a good outcome, and it never stakes everything on one level.
- Benchmarks in the position files are **planning estimates**, not NCAA standards. Calibrate against the actual rosters of your target schools.
- **No plan can honestly promise a 75-95% chance of D1** (see `10`). The calculator shows that range appears once written D1 offers exist.
- No plan can guarantee an offer. This one maximizes the controllable inputs: measurables, tape, grades, and the right coaches seeing you at the right time.
