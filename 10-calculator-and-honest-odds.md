# 10 · The Calculator, the Weekly Ranges, and the Honest Odds

## The 75-95% question

You asked for a plan that puts every position at a 75-95% chance of going D1. **No plan can honestly promise that**, and I won't write one that claims it.

- The NCAA's own data: **3.0%** of high school football players end up on a Division I roster (`08`). D1 has a fixed number of roster spots, so a plan that put most of its followers there would have to push other players out.
- Athletes who get there are, almost by definition, in the top few percent athletically, academically on track, and seen by the right staffs.

What the plan **can** do, and what the calculator shows you:

1. **Metrics alone do not reach 75%.** A player whose numbers match a typical D1 signee, with good grades and exposure but no offers, sits at roughly **27-39%** (table below).
2. **75-95% is reached through offers.** With one written D1 scholarship offer behind the same profile the model gives **87-90%**; with two, **94-95%**. The job of the plan is therefore: hit the gate numbers, build exposure, and convert it into at least one written D1 offer by junior spring or summer.
3. **If you are not near the gate numbers, the honest path is a different level.** Reaching *some* college football (any NCAA level, with the same offers logic) is a far higher-probability goal, and FCS, D2 and D3 are good outcomes, not consolation prizes.

## What the calculator is

`calculator/index.html` (single file, works offline) and the same page published as a link. Enter position, grade, week of the school year, your metrics, grades, exposure and any written offers. It returns:

- Your chance of reaching **any NCAA, D1, FBS and Power-4** levels
- How each of your metrics compares with **this week's range** for athletes who go on to sign D1
- How many points **each additional offer** adds
- The **biggest levers** you can pull (change in D1 chance)

## How the model works (every assumption is visible in `calculator/model.js`)

1. **Start from base rates** (NCAA research, A): any NCAA 7.5%, D1 3.0%. FBS 1.6% and Power-4 0.8% are derived estimates (`08`).
2. **Metrics:** for each metric, compare yours with the age-adjusted average for your position, grade and week (a standard-score comparison). Athletes who reach a level sit above average by an amount that depends on the level and on how strongly that metric selects signees. Each metric contributes a likelihood ratio; contributions are summed and then **discounted for overlap** (0.5, or 0.3 once offers exist, because offers already contain the athletic evaluation).
3. **Grade reliability:** metrics count at 45% in 9th grade, 60% in 10th, 85% in 11th, 100% in 12th, because younger athletes' numbers predict less.
4. **Factors** (multipliers on the odds):

| Factor | Multipliers |
|---|---|
| Core GPA | below 2.3: 0.15 · 2.3-2.99: 1.0 · 3.0-3.49: 1.25 · 3.5+: 1.5 |
| NCAA cores on pace | behind: 0.3 · on pace: 1.0 |
| Recognition | none 1.0 · all-conference 1.6 · all-state 2.5 |
| Verified numbers | unverified 0.7 · laser/verified 1.3 |
| Camps with D1 staff | 0: 0.8 · 1-2: 1.1 · 3+: 1.4 |
| Outreach | <10 schools: 0.7 · 10-39: 1.0 · 40+: 1.3 |
| Health | healthy 1.0 · injured 0.6 |

5. **Offers** (multipliers by effective count of written offers 0 / 1 / 2 / 3+): any NCAA 1 / 12 / 30 / 80 · D1 1 / 25 / 60 / 150 · FBS 1 / 30 / 80 / 200 · Power-4 1 / 40 / 100 / 250. An FCS offer counts 0.3 toward FBS; a G5 offer counts 0.3 toward Power-4.
6. Results are forced to nest (P4 ≤ FBS ≤ D1 ≤ any NCAA).

**What is measured and what is assumed:** the base rates are NCAA data. **Everything else is my assumption**: position population means and spreads, how strongly each metric selects signees, the factor multipliers, the offer multipliers. I could not find published data to fit them (`08` section 8). Treat the output as a structured estimate that responds sensibly to inputs, not as a calibrated forecast. If you can send me position rankings exports (height, weight, ratings) I can replace the assumed distributions with real ones.

## What the model says, by position

Senior year, week 1 (computed by `tools/gate_table.js` from the model):

| Position | Average senior, no extras | Typical D1 profile, weak exposure | Typical D1 profile, strong exposure, no offer | + 1 written D1 offer | + 2 offers | + 3 offers |
|---|---|---|---|---|---|---|
| QB | 0.5% | 3.0% | 27% | 87% | 94% | 97% |
| RB | 0.4% | 3.7% | 32% | 88% | 95% | 98% |
| WR | 0.3% | 4.5% | 36% | 89% | 95% | 98% |
| TE | 0.4% | 3.3% | 29% | 87% | 94% | 98% |
| OL | 0.3% | 4.1% | 34% | 89% | 95% | 98% |
| DL | 0.4% | 3.8% | 32% | 88% | 95% | 98% |
| LB | 0.4% | 3.4% | 30% | 87% | 94% | 98% |
| DB | 0.3% | 5.0% | 39% | 90% | 95% | 98% |
| K | 0.4% | 3.8% | 32% | 88% | 95% | 98% |
| P | 0.4% | 3.9% | 33% | 88% | 95% | 98% |
| LS | 0.5% | 3.1% | 28% | 87% | 94% | 98% |

Columns: "Typical D1 profile" uses the profile in the second table. "Weak exposure" = GPA 2.3-2.99, unverified numbers, no camps, no outreach, no recognition. "Strong exposure" = GPA 3.0-3.49, verified numbers, all-conference, 3+ camps, 40+ contacts, healthy. Offers are D1 scholarship offers.

**Gate profile (senior year): the metrics of a typical D1 signee, per the model; Power-4 medians in brackets**

| Position | Metric 1 | Metric 2 | Metric 3 | Metric 4 | Metric 5 |
|---|---|---|---|---|---|
| QB | Height: 73.4 (P4 73.8) | Weight: 195 (P4 198) | 40-yd dash: 4.75 (P4 4.71) | Vertical: 30.7 (P4 31.3) | Throw velocity: 56 (P4 58) |
| RB | Height: 70.6 (P4 70.9) | Weight: 201 (P4 205) | 40-yd dash: 4.50 (P4 4.44) | Vertical: 36.1 (P4 37.2) | 5-10-5 shuttle: 4.27 (P4 4.23) |
| WR | Height: 72.9 (P4 73.3) | Weight: 179 (P4 182) | 40-yd dash: 4.50 (P4 4.44) | Vertical: 36.1 (P4 37.2) | 5-10-5 shuttle: 4.25 (P4 4.21) |
| TE | Height: 76.1 (P4 76.7) | Weight: 234 (P4 238) | 40-yd dash: 4.74 (P4 4.69) | Vertical: 30.6 (P4 31.3) | 5-10-5 shuttle: 4.56 (P4 4.53) |
| OL | Height: 76.5 (P4 77.1) | Weight: 306 (P4 318) | 40-yd dash: 5.15 (P4 5.10) | Vertical: 27.1 (P4 27.7) | Bench press 225 lb: 12 (P4 13) |
| DL | Height: 74.9 (P4 75.3) | Weight: 263 (P4 272) | 40-yd dash: 4.66 (P4 4.59) | Vertical: 31.1 (P4 31.9) | Bench press 225 lb: 13 (P4 13) |
| LB | Height: 72.6 (P4 72.9) | Weight: 220 (P4 224) | 40-yd dash: 4.60 (P4 4.55) | Vertical: 34.6 (P4 35.5) | 5-10-5 shuttle: 4.38 (P4 4.34) |
| DB | Height: 72.0 (P4 72.4) | Weight: 179 (P4 181) | 40-yd dash: 4.45 (P4 4.39) | Vertical: 36.6 (P4 37.8) | 5-10-5 shuttle: 4.25 (P4 4.20) |
| K | Max FG range: 50 (P4 52) | FG % inside 40 yd: 76 (P4 78) | Kickoff touchback rate: 37 (P4 41) |  |  |
| P | Average punt distance: 41.8 (P4 43.2) | Hang time: 4.32 (P4 4.42) | Operation time: 2.17 (P4 2.13) |  |  |
| LS | Punt snap time: 0.73 (P4 0.71) | Snap accuracy: 84 (P4 86) | Weight: 235 (P4 240) |  |  |

If your metrics are at or above these and your exposure is strong, you are in the position where one or two real offers put you in the 75-95% zone. If they are well below, `06` T4 and T10 tell you what to do next.

## Week-by-week ranges

`weekly/<POS>.csv` has **208 rows per position** (grades 9-12, 52 weeks each; week 1 = first week of August). For every metric it gives: the age-peer average, and for athletes who go on to sign D1 the **floor (10th percentile), 25th, target (median), 75th and stretch (90th)**, plus the Power-4 median. It also flags **test weeks** (weeks 20, 36, 47), **deload weeks**, the **training phase** and the **recruiting action** due that week. `weekly/README.md` summarizes the checkpoints.

How the ranges are built: the age-peer average rises through the 4 years following the season (small gains in-season, larger in the spring build and summer peak; 36%/36%/28%/8% of the 9th-to-12th gain per grade-year). The D1 prospects' median sits above the peer average by the same amount as at senior year, and the spread is wider in 9th and 10th grade (late bloomers) and narrows by 12th. **They are model estimates**: use them as a pace chart, not a verdict. Falling below the floor on two consecutive test weeks is the trigger to review training, health and the position decision tree.

## How to use it each month

1. Test on the scheduled weeks with laser timing.
2. Enter results in the calculator and note the D1 number and the lever list.
3. Update `trackers/testing.csv`.
4. After 30 sends, run `python3 tools/funnel.py` to see your real reply rate versus the prior.
5. When an offer arrives, enter it and re-read `06` T3.

## Re-building

```bash
node tools/gen_weekly.js        # regenerates weekly/*.csv and weekly/README.md
node tools/build_calculator.js  # rebuilds calculator/index.html from model.js + index.src.html
node tools/gate_table.js        # reprints the tables above from the model
```
