# Simulation with competition tier and varsity production

Reps: 200 cohorts of 100 per arm, seed 7, mean adherence 0.55. Same world as `REPORT.md`, with a school tier and a raw varsity production index added.

## What was added to the simulated world (all assumptions)

- Tier mix: 1A-2A 25%, 3A-4A 35%, 5A-6A 28%, 7A / NATL 12%.
- Raw production index = 50 + 14 x (talent z-score) + tier inflation (1A-2A +8, 3A-4A +0, 5A-6A -4, 7A / NATL -8) + noise (sd 11), clipped to 0-100.
- Signing does not depend on production or tier. They are evidence about talent only, so the test is whether the model reads that evidence well.
- Specialists (K, P, LS) are left out of the scores: production is not scored for them.

## Does the production mod improve the calculator? (D1 prediction, end of grade 12)

### Playbook arm, 18,800 players, 8.65% signed D1

| Model | Mean predicted D1 | Brier (lower is better) | Log loss | AUC |
|---|---|---|---|---|
| calculator only | 4.50% | 0.06357 | 0.21730 | 0.8937 |
| plus tier x production | 5.34% | 0.05839 | 0.19515 | 0.9134 |
| plus production, tier ignored | 5.37% | 0.05830 | 0.19480 | 0.9135 |

### Control arm, 18,800 players, 2.86% signed D1

| Model | Mean predicted D1 | Brier (lower is better) | Log loss | AUC |
|---|---|---|---|---|
| calculator only | 1.95% | 0.02322 | 0.08834 | 0.9213 |
| plus tier x production | 2.42% | 0.02181 | 0.08075 | 0.9377 |
| plus production, tier ignored | 2.43% | 0.02179 | 0.08068 | 0.9378 |

## Predicted vs observed D1 rate by school tier (playbook arm)

| Tier | Players | Mean raw production | Observed D1 | Calculator only | Plus tier x production | Production, tier ignored |
|---|---|---|---|---|---|---|
| 1A-2A | 4,711 | 58.0 | 8.68% | 4.47% | 4.85% | 5.80% |
| 3A-4A | 6,484 | 49.8 | 8.70% | 4.52% | 5.40% | 5.40% |
| 5A-6A | 5,433 | 46.1 | 8.52% | 4.49% | 5.54% | 5.13% |
| 7A / NATL | 2,172 | 42.1 | 8.75% | 4.58% | 5.75% | 4.98% |

## Players with raw production of 70 or more, by tier (the small-school inflation check)

| Tier | Players | Observed D1 | Calculator only | Plus tier x production | Production, tier ignored |
|---|---|---|---|---|---|
| 1A-2A | 1,193 | 29.09% | 9.67% | 11.82% | 13.82% |
| 3A-4A | 817 | 44.31% | 12.72% | 17.69% | 17.69% |
| 5A-6A | 470 | 52.77% | 14.59% | 20.96% | 20.02% |
| 7A / NATL | 118 | 61.02% | 17.09% | 24.23% | 22.62% |

## Predicted vs observed by raw production bucket (playbook arm)

| Raw production | Players | Observed D1 | Calculator only | Plus tier x production |
|---|---|---|---|---|
| 0-30 | 2,679 | 0.00% | 0.73% | 0.48% |
| 30-50 | 6,732 | 0.77% | 2.23% | 2.05% |
| 50-70 | 6,791 | 8.03% | 5.44% | 6.49% |
| 70-85 | 2,056 | 31.37% | 10.03% | 13.34% |
| 85-100 | 542 | 70.85% | 18.79% | 25.53% |

## How much small-school inflation would make the multipliers right? (sensitivity, playbook arm)

The real D1 rate does not depend on tier in this world, so a well-corrected model predicts the same D1 rate in every tier. The gap column is the 7A / NATL prediction minus the 1A-2A prediction (observed gap is the truth). Gap near zero is the goal.

| Inflation scale | Inflation by tier | Observed gap | Gap, tier x production | Gap, tier ignored | Brier, tier x production | Brier, tier ignored |
|---|---|---|---|---|---|---|
| 0.0x | +0, +0, -0, -0 | -0.07 pts | +1.93 pts | +0.26 pts | 0.05882 | 0.05841 |
| 0.5x | +4, +0, -2, -4 | -0.07 pts | +1.49 pts | -0.23 pts | 0.05869 | 0.05843 |
| 1.0x | +8, +0, -4, -8 | -0.07 pts | +1.01 pts | -0.72 pts | 0.05860 | 0.05848 |
| 1.5x | +12, +0, -6, -12 | -0.07 pts | +0.53 pts | -1.18 pts | 0.05855 | 0.05858 |
| 2.0x | +16, +0, -8, -16 | -0.07 pts | +0.04 pts | -1.63 pts | 0.05855 | 0.05872 |

## How to read this

- Brier and log loss measure how close the predicted odds are to what happened; AUC measures how well the model ranks players. A better model has lower Brier and log loss and a higher AUC.
- Because production is a noisy proxy of talent in this world, the mod can only help by the amount of information production carries. A tiny gain is the expected result, not a failure.
- If "tier ignored" over-predicts the small-school rows and "plus tier x production" does not, the multipliers are doing their job. That depends on the assumed inflation numbers above: change them and the answer can change.
- Both models under-predict the top production buckets (the odds effect is capped at about x1.9, while production here is very informative: noise sd 11 against a 14-point slope). Real box scores are noisier than this, so the cap is the safer direction.
- The calculator, which was calibrated on the no-playbook cohort, also under-predicts the playbook arm overall (4.5% predicted vs 8.7% signed). That gap existed before the production mod; see REPORT.md.
- Why the playbook arm is under-predicted is NOT established by this run. One hypothesis: the simulated playbook also builds non-measurable skill, film and visibility, which the calculator can only see through the exposure factors, so it reads the same measurables as less promising than they are. Testing that would need a run with those pieces switched off one at a time.
- This validates the mechanism against an assumed world. It does not validate the 0.78 / 1.00 / 1.12 / 1.24 values against real recruiting data, which this repo does not have.
