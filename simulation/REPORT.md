# Simulation: 100 ninth graders go through the playbook

200 replications of a 100-player cohort (position mix: QB 6, RB 9, WR 14, TE 6, OL 18, DL 14, LB 11, DB 16, K 3, P 1, LS 2), grades 9-12, seed 7. Each player is simulated twice from the same random draws: **without** the playbook and **with** it.

> **This is a stress test of my own assumptions, not evidence that the playbook works.** Every effect size below is an assumption; the lift in the results is mostly produced by those assumptions. With no playbook the simulation is calibrated to the real base rates (3.0% sign D1, 7.5% any NCAA, 1.6% FBS).

## Headline: signees per 100 players

| Level | No playbook (mean, 90% range) | With playbook (mean, 90% range) | Average lift (90% range) | P(at least 1 signee in the cohort) |
|---|---|---|---|---|
| Division I (FBS or FCS) | 2.95 (1-6) | 9.03 (5-14) | +6.08 (3 to 10) | 98% to 100% |
| FBS | 1.67 (0-4) | 5.28 (2-10) | +3.61 (1 to 7) | 82% to 99% |
| Any NCAA program | 7.36 (3-12) | 18.82 (13-26) | +11.46 (7 to 17) | 100% to 100% |

**What it says:** a 100-player cohort produces only a handful of D1 signees even with the playbook, and the spread between cohorts is large (luck dominates a single group of 100). The playbook shifts the odds for each player; it does not turn 100 players into 75 D1 players.

## Does anyone reach 75-95%?

Run through the calculator at the start of senior year with **no written offers**, the highest P(D1) of any simulated player was **62.1%** and **0.00%** of players were at or above 75%. The 75-95% zone only appears after real D1 offers; nothing in the simulation or the playbook can create that on its own (see `10-calculator-and-honest-odds.md`).

## Assumptions that drive the result

- Athletic improvement at 100% adherence: **0.25 sd** over 4 years above normal development; skill/IQ improvement: **0.2 sd**.
- Adherence: each player completes on average **55%** of weekly plans (Beta-distributed, falling from grade 9 to 12). Mean share of the full training effect actually realised: **56%**.
- Tutoring and weekly grade checks raise the yearly chance of moving up a GPA band and of recovering core-course pace; load management lowers the chance of a limiting injury; the worth-it camp check, verified testing and outreach lift the exposure factors. All sizes are in `PARAMS`.
- Who signs: a selection score from measurables (49%) plus film/skill/IQ (51%) and the academic and exposure factors, with a hard eligibility gate (core GPA band, core-course pace). Cut-offs are set so the no-playbook rate matches the NCAA base rates.
- Eligibility at the start of senior year: 75% without the playbook vs 86% with it. Core GPA at 3.0 or higher: 60% vs 70%.

## Sensitivity: D1 signees per 100 (control to playbook)

| Athletic effect (sd) | Adherence 30% | Adherence 55% | Adherence 80% |
|---|---|---|---|
| 0.0 | 2.73 to 4.36 | 3.11 to 6.27 | 3.35 to 8.77 |
| 0.15 | 2.73 to 5.00 | 3.11 to 7.76 | 3.35 to 11.27 |
| 0.3 | 2.73 to 5.76 | 3.11 to 9.24 | 3.35 to 14.70 |
| 0.5 | 2.73 to 6.86 | 3.11 to 12.38 | 3.35 to 19.98 |

Even with zero athletic effect the simulated playbook roughly doubles D1 signing at 55% adherence. That comes entirely from the assumed academic, injury and exposure effects, which use the calculator's own likelihood-ratio tables (themselves assumption D, not measured causal effects) and are likely the most generous part of this model. Treat the table as what the assumptions imply, not a forecast; a skeptical reader should discount the lift heavily.

## Does the player stay on the playbook's pace chart?

Share of players at or above the D1-prospect **floor** (worst 10% of athletes who go on to sign D1) on every non-height metric at each test week. The ranges describe athletes who end up at D1, so most ordinary players sit below them; that is expected and is what the "below the floor twice" decision tree is for.

| Test point | No playbook at/above floor | With playbook at/above floor | With playbook at/above 25th | With playbook at/above target |
|---|---|---|---|---|
| Grade 9, week 20 | 23% | 23% | 4% | 0.2% |
| Grade 9, week 36 | 23% | 24% | 4% | 0.2% |
| Grade 9, week 47 | 24% | 25% | 5% | 0.3% |
| Grade 10, week 20 | 20% | 22% | 5% | 0.3% |
| Grade 10, week 36 | 20% | 23% | 5% | 0.4% |
| Grade 10, week 47 | 21% | 24% | 6% | 0.5% |
| Grade 11, week 20 | 16% | 20% | 5% | 0.7% |
| Grade 11, week 36 | 18% | 22% | 7% | 1.0% |
| Grade 11, week 47 | 19% | 24% | 7% | 1.3% |
| Grade 12, week 20 | 16% | 20% | 7% | 1.4% |
| Grade 12, week 36 | 17% | 22% | 8% | 1.8% |
| Grade 12, week 47 | 18% | 23% | 9% | 2.1% |

## Check on the calculator

The calculator was run on the simulated no-playbook players at the start of grade 12 (no offers entered) and compared with who actually signed D1 in the simulation. The simulation uses a different generating process from the calculator, so agreement is informative but not proof.

| Calculator P(D1) | Players | Mean predicted | Signed D1 in simulation |
|---|---|---|---|
| 0% to 1% | 2709 | 0.3% | 0.3% |
| 1% to 2% | 508 | 1.4% | 2.0% |
| 2% to 4% | 372 | 2.8% | 7.5% |
| 4% to 8% | 220 | 5.5% | 14.5% |
| 8% to 15% | 119 | 10.8% | 21.0% |
| 15% to 30% | 52 | 20.3% | 42.3% |
| 30% to 100% | 20 | 44.2% | 55.0% |

The calculator under-predicts the simulated players in the middle bands (e.g. 4-8% predicted vs 14.5% observed). That mismatch reflects the simulation's different generating process, so it is a reason to recalibrate against real recruit data, not proof the calculator is wrong or right.

Brier score 0.0285 against 0.0328 for always predicting the base rate (lower is better; smaller than the baseline means it ranks players usefully).

## Why most players still do not sign D1 (playbook arm)

91% of players do not sign D1 even with the playbook. Of those misses:

- **99.7%** simply fall short of the score cut-off, which is set so only the top ~3% sign without the playbook. A 0.25 sd assumed gain does not move a typical player into that group.
- **0.3%** had the score but were blocked by GPA or core courses. The playbook raises eligibility, but eligibility is rarely what decides who misses.
- **10%** of all players finish within 0.5 sd of the cut-off, so luck, one more factor or one fewer injury would flip them.
- Half of the score is film, skill and football IQ, which the playbook only nudges (0.2 sd at full adherence); at 55% adherence only about 56% of the training effect is realised.
- These causes come from the model structure and my assumptions, not from real players.

## Limits

- The cohort has the position mix of a typical roster, not a recruited group; real players self-select, coaches change, injuries and transfers are richer than modelled, and recruiting depends on the school and the year.
- No claim here is evidence about real players. To test the playbook you need real athletes logging real results in `trackers/`; `tools/funnel.py` and `tools/test_against_recruits.js` are the places to compare.
- Re-run with different assumptions: edit `PARAMS` at the top of `simulation/simulate_cohort.py`.
