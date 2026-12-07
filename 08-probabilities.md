# 08 · Probability Map (researched)

Every number carries a confidence label. **A** = NCAA primary document I read directly. **B** = reputable secondary source, primary not seen. **C** = derived by me from A/B numbers (math shown). **D** = my assumption (flagged; to be replaced with your own data).

## 1. The funnel: high school to college (football, men)

| Step | Number | Label | Source |
|---|---|---|---|
| HS participants (2022-23) | 1,028,761 | A | NCAA research PDF (NFHS survey) |
| NCAA participants (2022-23) | 77,204 | A | NCAA research PDF |
| **HS → any NCAA** | **7.5%** | A | same |
| **HS → NCAA Division I** | **3.0%** | A | same |
| HS → NCAA Division II | 2.0% | A | same |
| HS → NCAA Division III | 2.5% | A | same |
| Newer figure (2024-25): 83,794 of 1,029,588 → NCAA | 8.1% | B | NCAA March 2026 update, via secondary coverage |

Reading it: **about 3 in 100** high school football players end up on a Division I roster (walk-ons included, since the NCAA counts roster participants). About 7 or 8 in 100 play at some NCAA level. The NCAA counts participants, not scholarships.

## 2. Inside Division I (my split)

| Level | Estimate | Label | Math |
|---|---|---|---|
| D1 total | 3.0% | A | above |
| FBS | ~1.6% | C | D1 3.0% × FBS share of D1 draft-eligible players (3,705 of 6,827 = 54%) |
| FCS | ~1.4% | C | D1 3.0% × 46% (3,122 of 6,827) |
| Power-4-type (autonomous conferences) | ~0.8% | C | FBS 1.6% × 50% (1,839 of 3,705 FBS draft-eligible are in the five autonomous conferences) |

Draft-eligible counts are from the NCAA PDF (A); using them as a proxy for roster share is my assumption (D).

## 3. College to the pros

| Step | Number | Label | Source |
|---|---|---|---|
| NCAA football players → NFL draft (2023) | **1.5%** (259 of 17,156 draft-eligible) | A | NCAA PDF |
| Picks by division: FBS 247, FCS 10, D2 2 | | A | NCAA PDF |
| Autonomous-5 conferences' picks: 206 (SEC 62, Big Ten 55, ACC 32, Big 12 30, Pac-12 27) | | A | NCAA PDF |
| Draft-eligible D1 chosen: all D1 3.8%; **FBS 6.7%**; **FCS 0.3%**; autonomous-5 **11%** | | A | NCAA PDF |
| 2025 draft: 257 of 18,621 (1.4%) | | B | secondary coverage of NCAA 2026 update |

**Lifetime odds, two ways (they are not the same):**
- Per-class math (C): 259 picks ÷ about 257,000 players per HS class (1,028,761 ÷ 4) ≈ **0.10%, about 1 in 1,000**.
- The widely quoted "1 in 4,000" (B) divides by all high school players across all four grades, which understates a single player's career odds. Use the per-class number for planning.

## 4. Recruit ratings

Draft rate by star rating (247Sports analysis of 2016-17 classes, B): **5-star 62.3%, 4-star 23.5%, 3-star 6%, 2-star 1.6%**. Two other analyses land close (5-star about 60%, 4-star 20-23%, 3-star about 5%, 2-star about 1.5%). Ratings are not required for anything in this plan; they are outcomes of evaluation, not inputs.

## 5. Offers and signings

| Fact | Number | Label | Source |
|---|---|---|---|
| FBS class size | about 20-25 signees per program | B | ESPN/CBS coverage |
| Average FBS staff, 2019 class | about 210 offers | B | HERO Sports via FootballScoop |
| SEC, 2019 | 298 offers → 24.1 signees (8.1%) | B | same |
| Southern Miss, 2019 | 503 offers → 26 signees (~5%) | B | same |
| Stanford, 2019 | 78 offers → 23 signees (~29%) | B | same |
| Roster rule | 105-player limit replaces the 85-scholarship cap at schools in the House settlement; start date and a revision reported differently by sources | B | CBS, NCSA, SI |

Interpretation: a single offer converts to a signature **at that school** only about 5-30% of the time, because good prospects hold several offers and pick one. That is a different question from "do I end up at D1", which is what the calculator uses offers for (offers are evidence that D1 programs want you).

## 6. Class slots by position (my estimate, D)

A typical FBS class of about 22 signees (roster shape of a 105-man team):

| Position | Typical signees/class | Notes |
|---|---|---|
| QB | 1-2 | Heavy portal competition |
| RB | 1-2 | |
| WR | 3 | |
| TE | 1-2 | |
| OL | 3-5 | Largest single group; offers come earliest |
| DL | 3-4 | |
| LB | 2-3 | |
| DB | 4-5 | Largest defensive group |
| K / P / LS | 0-2 combined | Often walk-on or one-per-class |

Use this to read T7 (depth chart): fewer slots at your position means a harder path and a bigger role for FCS/D2/D3.

## 7. Outreach funnel priors (D)

| Tier | Reply to first personalized email | After 2 follow-ups | Camp invite | Offer within a year (strong film) |
|---|---|---|---|---|
| Reach | 10-20% | 20-35% | 10-20% | 0-5% |
| Target | 25-40% | 40-60% | 25-40% | 5-15% |
| Foundation | 40-60% | 60-80% | 40-60% | 15-35% |

These are guesses. `python3 tools/funnel.py` blends them with your own contact log (Beta update) and gives you a range that tightens as you send. Coaches may not be permitted to reply during some periods (see `09`), so non-response early is not rejection.

## 8. What I could not find

- Position-specific HS → D1 odds (no published dataset)
- Verified measurable distributions by division and position (no NCAA-published benchmark; the calculator uses my assumed means, see `10`)
- Current offer-to-signee ratios (only 2019 found)
- Real coach email response rates
- D2/D3 odds by position

If you can export 247Sports/On3 position rankings, I can compute real measurable distributions; send them and I'll replace the assumptions.
