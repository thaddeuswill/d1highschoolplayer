# 16 · Position Fit: Where to Start and When to Move

A player's frame and athletic numbers decide which positions are realistic. This guide uses the same model as the calculator (`calculator/model.js`) to compare a player across positions, then adds rules for **when** a move is worth making.

> Plan estimates, not rules. The wingspan bonus and the 1.5x move trigger are my planning rules (assumption D). Measurements before grade 11 are only partly reliable (45% in grade 9, 60% in grade 10, 85% in grade 11), so early recommendations are a starting point, not a verdict.

## Run it

```bash
node tools/posfit.js --grade 10 --week 36 --height 6-3 --weight 235 --forty 5.0 --vertical 27 --agility 4.6 --wingspan 6-6 --current LB
```

Inputs: grade, week (use a test week: 20, 36 or 47), height (ft-in), weight, laser 40, vertical, 5-10-5 (`--agility`), wingspan, and optional `--throwvel` (needed to score QB) and `--bench`. `--current` is the position now played. It prints each position's P(D1) from metrics alone (no academics or exposure), the same number adjusted for wingspan, how many metrics are at or above the D1 25th-percentile line for that position, and a recommendation. K, P and LS are not scored here; they are chosen by kicking and snapping skill (see `positions/K-P-LS.md`).

**On the roadmap pages:** both `site/index.html` and `site/combined/index.html` have a "Position fit" card (same logic, `calculator/posfit.js`). "Fill from my page" copies your position, grade and any numbers you've entered or logged. Rebuild with `node tools/build_site_data.js && node tools/build_combined.js`.

## What it looks at

| Piece | How it is used |
|---|---|
| Height, weight, 40, vertical, 5-10-5 | Scored against each position's D1 profile, weighted the way the calculator weights them (OL: weight and height; WR/DB: speed and jump; and so on) |
| Wingspan | **Ape index** = wingspan minus height. Above +2 inches adds a small bonus for OL, DL, TE, DB, WR, LB; below +2 subtracts it. Frames cannot be trained, so this is the one factor that pushes you toward a position |
| Throw velocity | Required before QB is considered; a QB is never judged on athleticism alone |
| Hand size, arm length | Not scored. Use the position files (OL and DL list 32-33 inch arms) as a check once a move is on the table |
| Skill and film | Not scored by the tool. It is the half of the decision the coach owns: does he look right at the new position in reps |

## Where to start

1. **Grade 9:** run it at the first test week. Start at the best fit among positions that match the frame today, and keep a second position in the plan. Do not lock into OL or DL only because of size: many 9th graders are still growing and 10-20 pounds can change the answer.
2. **Grade 10:** re-run at weeks 20, 36 and 47. Build film at the first and second positions.
3. **Grade 11:** this is the recruiting year. Stay where the numbers and film agree, because switching now costs reps and tape. Change only if both test weeks agree and a coach supports it.
4. **Grade 12:** do not move unless a college staff asks for it. A recruiter who sees a player at a new position wants film from that position.

## When to move

Move only when **all** of these hold:
1. The tool says another position fits at least **1.5x better** and **1 point or more** of P(D1) better, at two consecutive test weeks.
2. The new position's key metrics are at or above the D1 25th-percentile line (the "at/above" column), and the current position's are not.
3. The player has 2-3 clips or practice reps at the new position and a coach agrees it looks natural.
4. It does not drop him below the position's weight or speed needs: no weight crashes, no gaining more than about 0.4 pounds a week (the weekly simulation uses this cap).

If only one test week says "move", log it and wait. A player who is a close second at two positions should put both on his film and title card.

## Common moves and what pushes them

| From | To | Metrics that point the way |
|---|---|---|
| QB | WR, DB, TE | Throw velocity under the position's floor, 40 and vertical above the receiver or safety line |
| RB | WR, LB, DB | Top speed and 5-10-5 at the WR/DB line, or weight past 215 lb with LB-level speed |
| WR | DB, TE, RB | Frame 6-3 and up with 220 lb and blocking effort points to TE; strong agility and hips points to DB |
| TE | OL, DL, LB, WR | Weight 250 lb and up with a weak 40 points to OL; speed under the WR line points to WR or H-back |
| OL | DL, TE | 40 and vertical above the OL line with a long frame points to DL or TE |
| DL | OL, LB | Weight past 270 lb with a weak 40 points to OL; under 235 lb with LB-level speed points to OLB/LB |
| LB | DL, TE, S | Gains weight and length: DL or TE; faster than the LB profile in space: safety |
| DB (safety) | LB | Heavier and a hard tackler: nickel or LB; CB to safety when the 40 slips but instincts stay |

These are plan cues; the tool gives the actual numbers for a player.

## Worked examples

**A. Grade 10 LB with a long frame** (6-3, 235 lb, 5.00 40, 27 inch vertical, wingspan 6-6):
```
Grade 10, week 36. Ape index (wingspan - height): +3 in
Pos  P(D1) metrics  adjusted(wingspan)  metrics used  at/above D1 25th line
TE     4.1%            4.5%            5     4/4
DL     3.1%            3.5%            4     3/3
OL     3.1%            3.5%            4     2/3
LB     3.2%            3.4%            5     2/4
WR     2.3%            2.4%            5     1/4
DB     2.1%            2.2%            5     1/4
RB     2.1%            2.1%            5     1/4
Not scored: QB (needs throw velocity)

Stay at LB for now: TE is not clearly better (needs 1.5x and +1 point; here 1.35x). Re-check at the next test week.
```
TE scores higher than LB but not by 1.5x, so the advice is to stay and re-check next test week; if TE stays ahead two tests in a row, log TE reps.

**B. Grade 9 player, no position yet** (5-9, 160 lb, 4.75 40, 30 inch vertical, 4.40 shuttle):
```
Grade 9, week 20. Ape index (wingspan - height): not given
Pos  P(D1) metrics  adjusted(wingspan)  metrics used  at/above D1 25th line
WR     3.8%            3.8%            5     4/4
DB     3.7%            3.7%            5     4/4
RB     3.5%            3.5%            5     4/4
LB     3.4%            3.4%            5     3/4
TE     2.8%            2.8%            5     3/4
DL     2.5%            2.5%            4     2/3
OL     1.7%            1.7%            4     2/3
Not scored: QB (needs throw velocity)

Start at WR or DB (best fit now). Grade 9 measurements are only 45% reliable, so keep a second position and re-run after each test week.
```
Speed and jump point to WR, DB or RB; the numbers are too close to rank, so start at WR or DB and keep RB as the second.

**C. Grade 11 TE who is growing into a lineman** (6-4, 255 lb, 5.20 40, 25 inch vertical, wingspan 6-8):
```
Grade 11, week 36. Ape index (wingspan - height): +4 in
Pos  P(D1) metrics  adjusted(wingspan)  metrics used  at/above D1 25th line
OL     2.4%            3.1%            4     2/3
TE     2.5%            3.0%            5     2/4
DL     1.9%            2.4%            4     1/3
LB     1.3%            1.5%            5     1/4
RB     0.6%            0.6%            5     1/4
WR     0.5%            0.5%            5     1/4
DB     0.4%            0.4%            5     1/4
Not scored: QB (needs throw velocity)

Stay at TE for now: OL is not clearly better (needs 1.5x and +1 point; here 1.02x). Re-check at the next test week.
```

OL and TE are a statistical tie, so there is no move yet. A coach sees what the tool can't: if blocking reps and film at OL look natural and weight is climbing steadily, log OL reps and see whether the next test week separates them.

## Limits
- Metric-only P(D1) ignores film, the biggest part of any move. It narrows the choices; it does not pick the position.
- Different positions have different roster counts, so a 4% fit at a crowded position is not 4% in practice.
- Re-run with real, laser-timed numbers at the same test weeks each time, or the comparison is noise (see `04`).
