#!/usr/bin/env python3
"""Builds simulation/POSITION_TABLE.md from simulation/weekly_<POS>.json (run weekly_sim.py per position first)."""
import json, os
D = os.path.dirname(os.path.abspath(__file__))
POS = ['QB', 'RB', 'WR', 'TE', 'OL', 'DL', 'LB', 'DB', 'K', 'P', 'LS']
P = lambda x: f'{100 * x:.0f}%'
L = ['# Weekly simulation by position\n',
     'Each position: 200 runs of one prospect through 208 weeks, **without** the playbook (adherence 0) and **with** it (adherence 0.8). Produced by `weekly_sim.py`; a stress test of assumed effect sizes, not a forecast. With 200 runs a 1-2 point difference is noise, and K/P/LS have very few real roster spots.\n',
     '## Tier odds\n', '| Pos | Arm | P4 | G5 | FCS | PWO/D2/D3 | No college | D1 or better |', '|---|---|---|---|---|---|---|---|']
data = {}
for p in POS:
    f = os.path.join(D, f'weekly_{p}.json')
    if not os.path.exists(f): continue
    data[p] = json.load(open(f))
    for arm, r in data[p].items():
        o = r['offer_probability_by_tier']
        L.append(f"| {p} | {'control' if arm.startswith('control') else 'playbook'} | {P(o['p4_scholarship'])} | {P(o['g5_scholarship'])} | {P(o['fcs_scholarship'])} | {P(o['pwo_or_d2_d3'])} | {P(o['no_college_football'])} | {P(r['p_d1_or_better'])} |")
L += ['\n## Weakest pillar with the playbook (share of the 208 weeks it was the lowest)\n', '| Pos | Measurables | Film | Academics | Outreach | Health | Most common |', '|---|---|---|---|---|---|---|']
for p, d in data.items():
    b = next(r for a, r in d.items() if a.startswith('playbook'))['bottleneck_share_of_weeks']
    top = max(b, key=b.get)
    L.append(f"| {p} | {P(b['measurables'])} | {P(b['film'])} | {P(b['academics'])} | {P(b['outreach'])} | {P(b['health'])} | **{top}** |")
L += ['\n## Weakest pillar with no playbook\n', '| Pos | Measurables | Film | Academics | Outreach | Health | Most common |', '|---|---|---|---|---|---|---|']
for p, d in data.items():
    b = next(r for a, r in d.items() if a.startswith('control'))['bottleneck_share_of_weeks']
    top = max(b, key=b.get)
    L.append(f"| {p} | {P(b['measurables'])} | {P(b['film'])} | {P(b['academics'])} | {P(b['outreach'])} | {P(b['health'])} | **{top}** |")
open(os.path.join(D, 'POSITION_TABLE.md'), 'w').write('\n'.join(L) + '\n')
print('\n'.join(L))
