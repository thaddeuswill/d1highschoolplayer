# Ablation: why the calculator under-predicts the playbook cohort

200 cohorts of 100, seed 7, end of grade 12 (week 47), specialists excluded. Calculator = `calculator/model.js` with no production input. "pred/obs" is mean predicted D1 chance divided by the simulated D1 signing rate: 1.00 is calibrated, below 1.00 is under-prediction.

| Group | Variant | Signed D1 (simulated) | Calculator predicts | pred/obs | AUC |
|---|---|---|---|---|---|
| reference | no playbook (control arm) | 2.86% | 1.95% | 0.68 | 0.921 |
| reference | full playbook | 8.65% | 4.50% | 0.52 | 0.894 |
| leave one out | full playbook minus physical | 7.19% | 3.58% | 0.50 | 0.895 |
| leave one out | full playbook minus skill | 7.59% | 4.50% | 0.59 | 0.893 |
| leave one out | full playbook minus academics | 7.31% | 3.98% | 0.55 | 0.904 |
| leave one out | full playbook minus exposure | 5.14% | 2.80% | 0.55 | 0.903 |
| leave one out | full playbook minus injury | 8.59% | 4.47% | 0.52 | 0.894 |
| add one in | no-playbook state plus physical | 3.65% | 2.46% | 0.67 | 0.917 |
| add one in | no-playbook state plus skill | 3.43% | 1.95% | 0.57 | 0.918 |
| add one in | no-playbook state plus academics | 3.41% | 2.20% | 0.64 | 0.909 |
| add one in | no-playbook state plus exposure | 5.08% | 3.15% | 0.62 | 0.911 |
| add one in | no-playbook state plus injury | 2.93% | 1.97% | 0.67 | 0.921 |
| functional form | full playbook, factor weight x2 in the world | 13.29% | 4.50% | 0.34 | 0.888 |

## Reading it

- Even with no playbook the calculator under-predicts (pred/obs 0.68); with the full playbook it is 0.52. The part of the gap that is already there without the playbook is a baseline calibration issue, not a playbook effect.
- Leave-one-out: the component whose removal moves pred/obs closest to 1.00 is the biggest source of what the calculator cannot see. Add-one-in shows the same from the other side.
- The skill component is invisible to the calculator by construction (it changes signing but not any measurable). Physical gains are visible, so they should be predicted well. Academics and exposure are visible through the factor indices.
- "Factor weight x2" tests a different idea: the simulated world weights academic and exposure factors differently from the calculator. This is a world-assumption test, not a playbook component.
- Everything here is the simulated world. It shows which assumed mechanism produces the gap, not what happens in real recruiting.

## Findings from this run

- Baseline: the calculator already under-predicts the no-playbook cohort at this snapshot (pred/obs 0.68), so about 32% of the miss exists before any playbook effect. That is a calibration issue at week 47 of grade 12 (the calculator was tuned on the week-1 snapshot) and should be checked separately.
- Removing each component from the full playbook changes pred/obs by: physical -0.02, skill +0.07, academics +0.02, exposure +0.02, injury -0.00. The largest improvement comes from removing skill.
- Exposure is not the main cause: removing it cuts the simulated D1 rate by 41% and the calculator by 38%, nearly the same proportion, so pred/obs barely moves.
- Physical gains do not explain the gap: the calculator sees them in the measurables, and removing them lowers observed and predicted by about the same proportion.
- The skill component is invisible to the calculator by design. Removing it moves pred/obs toward 1.00 but does not change rank accuracy (AUC), so skill explains a small part of the level miss and none of the ordering.
- Factor weight x2 (a different world, not a playbook component) widens the gap to 0.34, so the gap is sensitive to how strongly the simulated world rewards academics and exposure relative to the calculator's likelihood ratios. That is the largest untested lever.
