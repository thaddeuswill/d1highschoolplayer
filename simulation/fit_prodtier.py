#!/usr/bin/env python3
"""Fit the competition-tier multipliers and the production effect from REAL past-player outcomes.

Input CSV (one row per player, evaluated at the end of grade 12 unless a grade column says otherwise):
  required:  pos, class_tier, gpa, prod_index, signed_tier
  metrics:   height (inches or 6'2"), weight, forty, vertical, agility, bench, throwvel   (blank = not measured)
  optional:  grade (default 12), week (default 47), cores_ok (1/0), honors (0-2), verified (1/0), camps (0-2), outreach (0-2), injury (1/0), film (1/0)
  class_tier: 0-3 or 1A-2A / 3A-4A / 5A-6A / 7A (NATL)      signed_tier: P4, G5, FBS, FCS or D1 count as D1; anything else counts as not D1

The model fitted is  logit P(D1) = calculator logit + a + beta * tanh((prod_index * m[tier] - 50) / 32)
with the 3A-4A multiplier fixed at 1.00, and a ridge pull toward today's plan values so a small file cannot swing the numbers.
If the file deliberately oversamples D1 signees, pass --true-rate 0.03 to correct the intercept. Nothing is applied automatically: the result is written to simulation/fitted_prodtier.json for you to review, then copied into calculator/prodtier.js.

Run:  python3 simulation/fit_prodtier.py players.csv        python3 simulation/fit_prodtier.py --demo   (synthetic file, tests the pipeline only)
"""
import argparse, csv, json, os, re, subprocess, sys, tempfile
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE); BRIDGE = os.path.join(HERE, 'node_bridge.js')
PRIOR = np.array([0.0, 0.7, 0.78, 1.12, 1.24])       # a, beta, m(1A-2A), m(5A-6A), m(7A)  (3A-4A fixed at 1.00)
SCALE = np.array([0.6, 0.35, 0.15, 0.15, 0.15])      # how far each parameter may move before the ridge bites
TIER_IDX = {'1A-2A': 0, '3A-4A': 1, '5A-6A': 2, '7A': 3, '7A/NATL': 3, 'NATL': 3, '7A / NATL': 3}
D1_LABELS = {'P4', 'G5', 'FBS', 'FCS', 'D1'}
METRICS = ['height', 'weight', 'forty', 'vertical', 'agility', 'bench', 'throwvel']
SKIP = {'K', 'P', 'LS'}


def parse_ht(x):
    x = str(x).strip()
    m = re.match(r"^(\d+)\s*['’-]\s*(\d+(?:\.\d+)?)", x)
    return float(m.group(1)) * 12 + float(m.group(2)) if m else float(x)


def load(path):
    rows, bad = [], []
    for n, r in enumerate(csv.DictReader(open(path, newline='', encoding='utf-8-sig')), start=2):
        r = {k.strip().lower(): (v or '').strip() for k, v in r.items() if k}
        try:
            pos = r['pos'].upper()
            if pos in SKIP: continue
            t = r['class_tier'].upper().replace(' ', '')
            tier = int(t) if t.isdigit() else TIER_IDX[t]
            if not 0 <= tier <= 3: raise ValueError('tier')
            y = 1.0 if r['signed_tier'].upper() in D1_LABELS else 0.0
            vals = {m: (parse_ht(r[m]) if m == 'height' else float(r[m])) for m in METRICS if r.get(m, '') != ''}
            g = lambda c, d: float(r[c]) if r.get(c, '') != '' else d
            gpa = float(r['gpa']); prod = float(r['prod_index'])
            rows.append(dict(pos=pos, tier=tier, y=y, vals=vals, gpa=gpa, prod=prod, grade=int(g('grade', 12)), week=int(g('week', 47)), film=bool(g('film', 1)),
                             idx=dict(gpaIdx=0 if gpa < 2.3 else 1 if gpa < 3.0 else 2 if gpa < 3.5 else 3, coresIdx=int(g('cores_ok', 1)), honorsIdx=int(g('honors', 0)), verifiedIdx=int(g('verified', 1)),
                                      campsIdx=int(g('camps', 1)), outreachIdx=int(g('outreach', 1)), injuryIdx=int(g('injury', 0)))))
        except Exception as e:
            bad.append((n, repr(e)))
    return rows, bad


def base_logit(rows):
    items = [dict(position=r['pos'], grade=r['grade'], week=r['week'], values=r['vals'], offers={'p4': 0, 'g5': 0, 'fcs': 0, 'other': 0}, **r['idx']) for r in rows]
    f = tempfile.NamedTemporaryFile('w', suffix='.json', delete=False); json.dump(items, f); f.close()
    p = np.array(json.loads(subprocess.run(['node', BRIDGE, 'predict', f.name], capture_output=True, check=True).stdout))[:, 1]; os.unlink(f.name)
    p = np.clip(p, 1e-6, 1 - 1e-6); return np.log(p / (1 - p))


def design(rows):
    tier = np.array([r['tier'] for r in rows]); prod = np.array([r['prod'] for r in rows]); g9 = np.array([0.5 if r['grade'] == 9 else 1.0 for r in rows])
    blocked = np.array([r['gpa'] < 2.3 or (r['grade'] >= 10 and not r['film']) for r in rows])
    return tier, prod, g9, blocked


def effect(th, tier, prod, g9, blocked):
    a, beta, m0, m2, m3 = th; mult = np.array([m0, 1.0, m2, m3])[tier]
    ln = beta * np.tanh((np.minimum(100, prod * mult) - 50) / 32)
    ln = np.where(blocked, np.minimum(ln, 0), ln) * g9
    return a + ln


def nll(th, off, y, D, lam):
    z = off + effect(th, *D); p = np.clip(1 / (1 + np.exp(-z)), 1e-9, 1 - 1e-9)
    return -(y * np.log(p) + (1 - y) * np.log(1 - p)).sum() + lam * (((th - PRIOR) / SCALE) ** 2).sum()


def fit(off, y, D, lam, start=None):
    th = (PRIOR.copy() if start is None else start.copy()); f = nll(th, off, y, D, lam); h = 1e-4
    for it in range(60):
        g = np.array([(nll(th + h * e, off, y, D, lam) - nll(th - h * e, off, y, D, lam)) / (2 * h) for e in np.eye(5)])
        H = np.zeros((5, 5))
        for i in range(5):
            for j in range(i, 5):
                ei, ej = np.eye(5)[i] * h, np.eye(5)[j] * h
                H[i, j] = H[j, i] = (nll(th + ei + ej, off, y, D, lam) - nll(th + ei - ej, off, y, D, lam) - nll(th - ei + ej, off, y, D, lam) + nll(th - ei - ej, off, y, D, lam)) / (4 * h * h)
        step = np.linalg.solve(H + 1e-3 * np.eye(5), g); t = 1.0
        while t > 1e-4:
            cand = th - t * step; cand[1] = max(0.0, cand[1]); cand[2:] = np.clip(cand[2:], 0.4, 1.8)
            fc = nll(cand, off, y, D, lam)
            if fc < f - 1e-10: th, f = cand, fc; break
            t /= 2
        else: break
    return th


def metrics(p, y):
    p = np.clip(p, 1e-6, 1 - 1e-6); order = np.argsort(p, kind='mergesort'); rk = np.empty(len(p)); rk[order] = np.arange(1, len(p) + 1); n1 = y.sum(); n0 = len(y) - n1
    return dict(brier=float(((p - y) ** 2).mean()), logloss=float(-(y * np.log(p) + (1 - y) * np.log(1 - p)).mean()), auc=float((rk[y == 1].sum() - n1 * (n1 + 1) / 2) / (n1 * n0)) if n1 and n0 else float('nan'))


def demo(path):
    sys.path.insert(0, HERE); import simulate_tier as st, simulate_cohort as sc
    sc.PARAMS['adh_mean'] = 0.55; st.INFLATE = st.INFLATE * 2.0     # synthetic world where small schools inflate by 16 points
    _, meta, items = st.collect(60, 5, 'playbook', want_items=True); rng = np.random.default_rng(1); keep = rng.choice(len(items), 800, replace=False)
    names = ['QB', 'RB', 'WR', 'TE', 'OL', 'DL', 'LB', 'DB', 'K', 'P', 'LS']
    with open(path, 'w', newline='') as f:
        w = csv.writer(f); w.writerow(['pos', 'class_tier', 'height', 'weight', 'forty', 'vertical', 'agility', 'bench', 'throwvel', 'gpa', 'prod_index', 'signed_tier'])
        for i in keep:
            it, m = items[i], meta[i]; v = it['values']
            w.writerow([it['position'], m[1], *[round(v[k], 2) if k in v else '' for k in METRICS], 3.0 if it['gpaIdx'] else 2.0, round(m[2], 1), 'FCS' if m[3] else 'NONE'])
    print('wrote SYNTHETIC demo file', path, '(800 rows; tests the pipeline, says nothing about real recruiting)')


def main():
    ap = argparse.ArgumentParser(); ap.add_argument('csv', nargs='?'); ap.add_argument('--demo', action='store_true'); ap.add_argument('--lam', type=float, default=2.0, help='ridge pull toward the plan values (higher = stickier)'); ap.add_argument('--boot', type=int, default=150); ap.add_argument('--true-rate', type=float, default=None, help='true D1 share of the population when the file deliberately oversamples D1 signees, e.g. 0.03; corrects the intercept a')
    a = ap.parse_args()
    path = a.csv
    if a.demo: path = os.path.join(HERE, 'demo_players.csv'); demo(path)
    if not path: ap.error('give a CSV path or --demo')
    rows, bad = load(path)
    if bad: print(f'skipped {len(bad)} unreadable rows, first: line {bad[0][0]} {bad[0][1]}')
    n = len(rows); y = np.array([r['y'] for r in rows]); tiers = np.bincount([r['tier'] for r in rows], minlength=4)
    print(f'{n} players, {int(y.sum())} signed D1 ({100 * y.mean():.1f}%), per tier {tiers.tolist()}')
    if n < 150 or y.sum() < 15: print('WARNING: under 150 players or under 15 D1 signees: the fit will mostly echo the plan values.')
    if (tiers < 30).any(): print('WARNING: a tier has under 30 players, so its multiplier is barely identified.')
    off = base_logit(rows); D = design(rows); th = fit(off, y, D, a.lam)
    rng = np.random.default_rng(3); boots = []
    for _ in range(a.boot):
        ix = rng.integers(0, n, n); Di = tuple(d[ix] for d in D); boots.append(fit(off[ix], y[ix], Di, a.lam, start=th))
    boots = np.array(boots); lo, hi = np.percentile(boots, 5, axis=0), np.percentile(boots, 95, axis=0)
    # honest check: 5-fold cross-validated comparison of the calculator alone, the plan values, and the fitted values
    folds = rng.permutation(n) % 5; pc = np.zeros(n); pp = np.zeros(n); pf = np.zeros(n); sg = lambda z: 1 / (1 + np.exp(-z))
    for k in range(5):
        tr, te = folds != k, folds == k; Dtr = tuple(d[tr] for d in D); Dte = tuple(d[te] for d in D); t2 = fit(off[tr], y[tr], Dtr, a.lam)
        pc[te] = sg(off[te]); pp[te] = sg(off[te] + effect(PRIOR, *Dte)); pf[te] = sg(off[te] + effect(t2, *Dte))
    cv = {'calculator only': metrics(pc, y), 'plan values': metrics(pp, y), 'fitted values': metrics(pf, y)}
    names = ['intercept a', 'production effect beta', 'multiplier 1A-2A', 'multiplier 5A-6A', 'multiplier 7A / NATL']
    L = [f'# Fit of the tier and production rules ({os.path.basename(path)})', '', f'{n} players, {int(y.sum())} D1 signees, per tier {tiers.tolist()}, ridge {a.lam}.', '', '| Parameter | Plan value | Fitted | 90% bootstrap range |', '|---|---|---|---|']
    for i, nm in enumerate(names): L.append(f'| {nm} | {PRIOR[i]:.2f} | {th[i]:.2f} | {lo[i]:.2f} to {hi[i]:.2f} |')
    if a.true_rate:
        lg = lambda p: np.log(p / (1 - p)); delta = lg(y.mean()) - lg(a.true_rate)
        L += ['', f'Oversampling correction: file D1 share {100 * y.mean():.1f}% vs true {100 * a.true_rate:.1f}% shifts the intercept by {delta:+.2f}. Corrected intercept a = {th[0] - delta:.2f}. This is valid only if D1 signees were oversampled uniformly across tiers and production levels; the multipliers and production effect are not shifted.']
    L += ['', '3A-4A multiplier is fixed at 1.00. A fitted value whose range contains the plan value is not evidence for changing it.', '', '## 5-fold cross-validated accuracy', '', '| Model | Brier | Log loss | AUC |', '|---|---|---|---|']
    for k, v in cv.items(): L.append(f'| {k} | {v["brier"]:.5f} | {v["logloss"]:.5f} | {v["auc"]:.4f} |')
    L += ['', 'Only adopt the fitted values if the fitted row beats the plan row here AND the ranges exclude the plan values. Re-run with more players before changing the terminal.']
    open(os.path.join(HERE, 'FIT_PRODTIER.md'), 'w').write('\n'.join(L) + '\n')
    json.dump(dict(n=n, params=dict(zip(['a', 'beta', 'm_1A2A', 'm_5A6A', 'm_7A'], th.tolist())), lo=lo.tolist(), hi=hi.tolist(), cv=cv, synthetic=bool(a.demo)), open(os.path.join(HERE, 'fitted_prodtier.json'), 'w'), indent=1)
    print('\n'.join(L))


if __name__ == '__main__':
    main()
