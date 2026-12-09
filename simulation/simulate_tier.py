#!/usr/bin/env python3
"""Cohort simulation with competition tier and varsity production in the model.

Same simulated world as simulate_cohort.py (100 ninth graders per rep, playbook arm and no-playbook arm, signing decided by
talent + academics + exposure, calibrated to D1 = 3.0%). On top of it:

  * each player attends a school of a random classification tier (assumed mix below)
  * each player has a raw varsity production index (0-100) that is a NOISY PROXY of talent and is INFLATED at small schools

Signing itself does not depend on production or tier: they are only evidence about talent. So this run answers one question:
does adding tier x production to the calculator (calculator/prodtier.js, the same code the terminal page runs) improve its
predictions, and does the tier multiplier correct for small-school inflation?

Every relationship below is an assumption. Run: python3 simulation/simulate_tier.py [--reps 200] [--seed 7] [--adh 0.8]
"""
import argparse, json, os, subprocess, sys, tempfile
import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import simulate_cohort as sc

OUT = sc.OUT
TIER_MIX = np.array([0.25, 0.35, 0.28, 0.12])         # assumed share of players in 1A-2A, 3A-4A, 5A-6A, 7A/NATL
TIER_NAMES = ['1A-2A', '3A-4A', '5A-6A', '7A / NATL']
INFLATE = np.array([8.0, 0.0, -4.0, -8.0])           # raw box-score index bonus (+) or penalty (-) for the same talent, by tier
PROD_SLOPE, PROD_NOISE = 14.0, 11.0                    # index points per sd of talent; noise sd
SKIP = {'K', 'P', 'LS'}                                # production is not scored for specialists


def auc(score, y):
    order = np.argsort(score, kind='mergesort'); ranks = np.empty(len(score)); ranks[order] = np.arange(1, len(score) + 1)
    n1 = y.sum(); n0 = len(y) - n1
    return float((ranks[y == 1].sum() - n1 * (n1 + 1) / 2) / (n1 * n0)) if n1 and n0 else float('nan')


def brier(p, y): return float(((p - y) ** 2).mean())
def logloss(p, y): p = np.clip(p, 1e-6, 1 - 1e-6); return float(-(y * np.log(p) + (1 - y) * np.log(1 - p)).mean())


def collect(R, seed, arm, want_items=False):
    rng = np.random.default_rng(seed); th = sc.thresholds(np.random.default_rng(seed + 1)); items, meta = [], []
    for pos, n in sc.POS_COUNTS.items():
        N = R * n; d = sc.draw_group(pos, N, rng); b = sc.build(pos, d, arm == 'playbook')
        z = (b['score'] - b['score'].mean()) / b['score'].std()
        tier = rng.choice(4, size=N, p=TIER_MIX)
        prod = np.clip(50 + PROD_SLOPE * z + INFLATE[tier] + rng.standard_normal(N) * PROD_NOISE, 0, 100)
        vals = sc.observed(pos, d, b, 12, 47, arm == 'playbook', sc.PARAMS['e_phys'])
        signed = ((b['score'] >= th[pos]['d1']) & b['eligible'])
        mets = sc.MODEL['positions'][pos]
        for i in range(N):
            items.append({'position': pos, 'grade': 12, 'week': 47, 'values': {m['id']: float(vals[i, k]) for k, m in enumerate(mets)}, 'gpaIdx': int(b['gpa'][i]),
                          'coresIdx': int(b['cores'][i]), 'honorsIdx': int(d.honors[i]), 'verifiedIdx': int(b['ver'][i]), 'campsIdx': int(b['camps'][i]), 'outreachIdx': int(b['outr'][i]),
                          'injuryIdx': int(b['inj'][i]), 'offers': {'p4': 0, 'g5': 0, 'fcs': 0, 'other': 0},
                          '_pt': {'pos': pos, 'grade': 12, 'comp': int(tier[i]), 'prod': float(prod[i]), 'gpa': 2.0 if b['gpa'][i] == 0 else 3.0, 'film': True}})
            meta.append((pos, int(tier[i]), float(prod[i]), bool(signed[i]), pos in SKIP))
    f = tempfile.NamedTemporaryFile('w', suffix='.json', delete=False); json.dump(items, f); f.close()
    pred = np.array(json.loads(subprocess.run(['node', sc.BRIDGE, 'predict3', f.name], capture_output=True, check=True).stdout)); os.unlink(f.name)
    return (pred, meta, items) if want_items else (pred, meta)


def analyse(pred, meta):
    pos = np.array([m[0] for m in meta]); tier = np.array([m[1] for m in meta]); prod = np.array([m[2] for m in meta]); y = np.array([m[3] for m in meta], float); spec = np.array([m[4] for m in meta])
    keep = ~spec
    out = {'n': int(keep.sum()), 'base_rate': float(y[keep].mean()), 'models': {}, 'by_tier': {}, 'by_prod': {}}
    names = ['calculator only', 'plus tier x production', 'plus production, tier ignored']
    for k, nm in enumerate(names):
        p = pred[keep, k, 1]; yy = y[keep]
        out['models'][nm] = dict(brier=brier(p, yy), logloss=logloss(p, yy), auc=auc(p, yy), mean_pred=float(p.mean()))
    for t in range(4):
        m = keep & (tier == t)
        out['by_tier'][TIER_NAMES[t]] = dict(n=int(m.sum()), observed=float(y[m].mean()), mean_prod_raw=float(prod[m].mean()),
                                              **{nm: float(pred[m, k, 1].mean()) for k, nm in enumerate(names)})
    for lo, hi in ((0, 30), (30, 50), (50, 70), (70, 85), (85, 101)):
        m = keep & (prod >= lo) & (prod < hi)
        if m.sum() >= 30: out['by_prod'][f'{lo}-{min(hi, 100)}'] = dict(n=int(m.sum()), observed=float(y[m].mean()), **{nm: float(pred[m, k, 1].mean()) for k, nm in enumerate(names)})
    # tier-corrected check: observed vs predicted among HIGH raw production (>=70) by tier: does the multiplier fix the small-school over-prediction?
    hi = {}
    for t in range(4):
        m = keep & (tier == t) & (prod >= 70)
        if m.sum() >= 30: hi[TIER_NAMES[t]] = dict(n=int(m.sum()), observed=float(y[m].mean()), **{nm: float(pred[m, k, 1].mean()) for k, nm in enumerate(names)})
    out['high_prod_by_tier'] = hi
    # P4 and FBS observed rates are not simulated per tier here; report mean predicted shifts only
    out['p4_mean'] = {nm: float(pred[keep, k, 3].mean()) for k, nm in enumerate(names)}
    return out


def pct(x, d=1): return f'{100 * x:.{d}f}%'


def report(R, seed, adh, res):
    L = ['# Simulation with competition tier and varsity production', '',
         f'Reps: {R} cohorts of 100 per arm, seed {seed}, mean adherence {adh}. Same world as `REPORT.md`, with a school tier and a raw varsity production index added.', '',
         '## What was added to the simulated world (all assumptions)', '',
         f'- Tier mix: {", ".join(f"{n} {pct(p, 0)}" for n, p in zip(TIER_NAMES, TIER_MIX))}.',
         f'- Raw production index = 50 + {PROD_SLOPE:.0f} x (talent z-score) + tier inflation ({", ".join(f"{n} {v:+.0f}" for n, v in zip(TIER_NAMES, INFLATE))}) + noise (sd {PROD_NOISE:.0f}), clipped to 0-100.',
         '- Signing does not depend on production or tier. They are evidence about talent only, so the test is whether the model reads that evidence well.',
         '- Specialists (K, P, LS) are left out of the scores: production is not scored for them.', '',
         '## Does the production mod improve the calculator? (D1 prediction, end of grade 12)', '']
    for arm in ('playbook', 'control'):
        o = res[arm]
        L += [f'### {arm.title()} arm, {o["n"]:,} players, {pct(o["base_rate"], 2)} signed D1', '', '| Model | Mean predicted D1 | Brier (lower is better) | Log loss | AUC |', '|---|---|---|---|---|']
        for nm, v in o['models'].items(): L.append(f'| {nm} | {pct(v["mean_pred"], 2)} | {v["brier"]:.5f} | {v["logloss"]:.5f} | {v["auc"]:.4f} |')
        L += ['']
    for arm in ('playbook',):
        o = res[arm]
        L += ['## Predicted vs observed D1 rate by school tier (playbook arm)', '', '| Tier | Players | Mean raw production | Observed D1 | Calculator only | Plus tier x production | Production, tier ignored |', '|---|---|---|---|---|---|---|']
        for t, v in o['by_tier'].items(): L.append(f'| {t} | {v["n"]:,} | {v["mean_prod_raw"]:.1f} | {pct(v["observed"], 2)} | {pct(v["calculator only"], 2)} | {pct(v["plus tier x production"], 2)} | {pct(v["plus production, tier ignored"], 2)} |')
        L += ['', '## Players with raw production of 70 or more, by tier (the small-school inflation check)', '', '| Tier | Players | Observed D1 | Calculator only | Plus tier x production | Production, tier ignored |', '|---|---|---|---|---|---|']
        for t, v in o['high_prod_by_tier'].items(): L.append(f'| {t} | {v["n"]:,} | {pct(v["observed"], 2)} | {pct(v["calculator only"], 2)} | {pct(v["plus tier x production"], 2)} | {pct(v["plus production, tier ignored"], 2)} |')
        L += ['', '## Predicted vs observed by raw production bucket (playbook arm)', '', '| Raw production | Players | Observed D1 | Calculator only | Plus tier x production |', '|---|---|---|---|---|']
        for t, v in o['by_prod'].items(): L.append(f'| {t} | {v["n"]:,} | {pct(v["observed"], 2)} | {pct(v["calculator only"], 2)} | {pct(v["plus tier x production"], 2)} |')
    L += ['', '## How much small-school inflation would make the multipliers right? (sensitivity, playbook arm)', '',
          'The real D1 rate does not depend on tier in this world, so a well-corrected model predicts the same D1 rate in every tier. The gap column is the 7A / NATL prediction minus the 1A-2A prediction (observed gap is the truth). Gap near zero is the goal.', '',
          '| Inflation scale | Inflation by tier | Observed gap | Gap, tier x production | Gap, tier ignored | Brier, tier x production | Brier, tier ignored |', '|---|---|---|---|---|---|---|']
    for r in res['sensitivity']: L.append(f'| {r["scale"]:.1f}x | {", ".join(f"{x:+.0f}" for x in r["inflate"])} | {100 * r["obs_gap"]:+.2f} pts | {100 * r["gap_mod"]:+.2f} pts | {100 * r["gap_notier"]:+.2f} pts | {r["brier_mod"]:.5f} | {r["brier_notier"]:.5f} |')
    L += ['', '## How to read this', '',
          '- Brier and log loss measure how close the predicted odds are to what happened; AUC measures how well the model ranks players. A better model has lower Brier and log loss and a higher AUC.',
          '- Because production is a noisy proxy of talent in this world, the mod can only help by the amount of information production carries. A tiny gain is the expected result, not a failure.',
          '- If "tier ignored" over-predicts the small-school rows and "plus tier x production" does not, the multipliers are doing their job. That depends on the assumed inflation numbers above: change them and the answer can change.',
          '- Both models under-predict the top production buckets (the odds effect is capped at about x1.9, while production here is very informative: noise sd 11 against a 14-point slope). Real box scores are noisier than this, so the cap is the safer direction.',
          '- The calculator, which was calibrated on the no-playbook cohort, also under-predicts the playbook arm overall (4.5% predicted vs 8.7% signed). That gap existed before the production mod; see REPORT.md.',
          '- Why the playbook arm is under-predicted is NOT established by this run. One hypothesis: the simulated playbook also builds non-measurable skill, film and visibility, which the calculator can only see through the exposure factors, so it reads the same measurables as less promising than they are. Testing that would need a run with those pieces switched off one at a time.',
          '- This validates the mechanism against an assumed world. It does not validate the 0.78 / 1.00 / 1.12 / 1.24 values against real recruiting data, which this repo does not have.']
    open(os.path.join(OUT, 'REPORT_TIER.md'), 'w').write('\n'.join(L) + '\n')


def sensitivity(R, seed):
    global INFLATE
    base = INFLATE.copy(); rows = []
    for k in (0.0, 0.5, 1.0, 1.5, 2.0):
        INFLATE = base * k
        pred, meta = collect(R, seed + 3, 'playbook'); o = analyse(pred, meta); bt = o['by_tier']
        gap = lambda nm: bt['7A / NATL'][nm] - bt['1A-2A'][nm]
        rows.append(dict(scale=k, inflate=[float(x) for x in INFLATE], brier_base=o['models']['calculator only']['brier'], brier_mod=o['models']['plus tier x production']['brier'], brier_notier=o['models']['plus production, tier ignored']['brier'],
                         obs_gap=bt['7A / NATL']['observed'] - bt['1A-2A']['observed'], gap_mod=gap('plus tier x production'), gap_notier=gap('plus production, tier ignored')))
    INFLATE = base
    return rows


def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--reps', type=int, default=200); ap.add_argument('--seed', type=int, default=7); ap.add_argument('--adh', type=float, default=None)
    a = ap.parse_args()
    if a.adh is not None: sc.PARAMS['adh_mean'] = a.adh
    res = {}
    for arm in ('playbook', 'control'):
        pred, meta = collect(a.reps, a.seed, arm); res[arm] = analyse(pred, meta)
    res['sensitivity'] = sensitivity(max(60, a.reps // 2), a.seed)
    json.dump(res, open(os.path.join(OUT, 'results_tier.json'), 'w'), indent=1)
    report(a.reps, a.seed, sc.PARAMS['adh_mean'], res)
    for arm in ('playbook', 'control'):
        print(arm, {k: (round(v['brier'], 5), round(v['auc'], 4)) for k, v in res[arm]['models'].items()})
    print('by tier (playbook):', {t: (round(v['observed'], 4), round(v['calculator only'], 4), round(v['plus tier x production'], 4), round(v['plus production, tier ignored'], 4)) for t, v in res['playbook']['by_tier'].items()})


if __name__ == '__main__':
    main()
