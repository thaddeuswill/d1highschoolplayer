#!/usr/bin/env python3
"""Week-by-week player simulation (grades 9-12, 208 weeks) driven by weekly/<POS>.csv and calculator/model.js constants.

State groups: PlayerState (identity, physical/injury, skill/film, academics, recruiting, controls) and SIM (SimConfig dict).
Outputs per prospect over N runs: projected tier, offer probability by tier, weekly bottleneck.

STRESS TEST, NOT A FORECAST: every rate in SIM is a plan assumption (assumption D). The tier cut-offs are calibrated so a
player with weekly_adherence = 0 reproduces the real base rates (P4 0.8%, FBS 1.6%, D1 3.0%, any NCAA 7.5%).
Usage:  python3 simulation/weekly_sim.py --position DB --runs 500 --adherence 0.8
        python3 simulation/weekly_sim.py --position QB --height 6-1 --weight 190 --runs 500
"""
import argparse, csv, json, math, os, subprocess
from dataclasses import dataclass, field, asdict
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
EXPORT = json.loads(subprocess.check_output(['node', os.path.join(ROOT, 'simulation', 'node_bridge.js'), 'export']))
SHARE = {int(k): v for k, v in EXPORT['shares'].items()}
SW = np.array(EXPORT['seasonWeights']); SWN = SW / SW.sum()
LAMBDA = {int(k): v for k, v in EXPORT['reliability'].items()}
LNLR = {k: np.log(np.array(v)) for k, v in EXPORT['factors'].items()}
ALIAS = {'CB': 'DB', 'S': 'DB', 'ST': 'K'}                     # your labels -> CSV/model positions
TIERS = ['p4_scholarship', 'g5_scholarship', 'fcs_scholarship', 'pwo_or_d2_d3', 'no_college_football']
PILLARS = ['measurables', 'film', 'academics', 'outreach', 'health']
LEVEL_Q = {'p4': 0.008, 'fbs': 0.016, 'd1': 0.030, 'ncaa': 0.075}

SIM = dict(                                                    # SimConfig
    e_phys=0.25, e_skill=0.20, rho=0.40, measured_share=0.49, factor_scale=0.5,
    lean_gain_cap_lbs_week=0.4,                                # clean weight gain cap per week
    # fatigue: f_next = f*decay + load.  decay is slower with poor sleep (low adherence) and fast on deload weeks.
    load={'In-season': 17.0, 'Base': 12.0, 'Build': 20.0, 'Peak': 17.0},    # fatigue points added per normal week
    decay_good_sleep=0.70, decay_poor_sleep=0.84, decay_deload=0.40,
    load_noise_planned=0.12, load_noise_unplanned=0.45,                   # weekly load variability; spikes when no plan is followed
    spike_ratio=1.35,                                                     # load above this multiple of the 4-week average counts as a spike
    injury_base=0.0048, injury_fatigue_slope=0.55, injury_spike_mult=2.2, injury_mobility_cut=0.35, injury_weeks=(1, 7),
    gpa_target_gain=0.35, gpa_sem_sd=0.22, camp_weeks=(40, 41, 42, 43, 44, 45, 46), social_flag_p=0.0008,
    outreach_start_grade=10, rng_seed=500,
)


@dataclass
class PlayerState:
    # 1. identity and baseline
    player_id: str = 'p0'; position: str = 'DB'; secondary_position: str = ''
    grad_year: int = 2030; current_grade: int = 9; week_index: int = 1
    height_in: float = 70.0; weight_lbs: float = 165.0; wingspan_in: float = 70.0; hand_size_in: float = 9.0
    # 2. physical, athletic and injury
    metrics: dict = field(default_factory=dict)               # observed values keyed by metric id (forty, vertical, ...)
    fatigue: float = 20.0; recovery_score: float = 80.0
    injury_status: str = 'healthy'; injury_weeks_left: int = 0; injury_risk: float = 0.0
    # 3. skill, film, performance
    position_skill_rating: float = 40.0; practice_effort_rating: float = 60.0
    competition_tier: str = 'average'; highlight_quality_score: float = 30.0; full_game_tape_ready: bool = False
    # 4. academics and eligibility
    core_gpa: float = 3.0; core_credits_completed: float = 0.0; ten_seven_met: bool = False
    test_score: int = 0; ncaa_registered: bool = False; eligibility_flag: str = 'eligible'
    # 5. recruiting, camps, visibility
    target_schools_count: int = 0; outreach_consistency: float = 0.0; camp_exposure_score: float = 0.0
    coach_interest_level: float = 0.0; social_red_flag: bool = False; verified_numbers: bool = False; honors_idx: int = 0
    # 6. controls
    season_phase: str = 'in_season'; weekly_adherence: float = 0.55; rng_seed: int = 500
    # latent (not shown): goodness draws and cumulative training effect
    u0: np.ndarray = None; dev: np.ndarray = None; talent: float = 0.0; c_train: float = 0.0
    chronic_load: float = 10.0; c_skill: float = 0.0; camps_done: int = 0; injured_ever_limiting: bool = False; bottleneck: str = ''


def parse_ht(s):
    s = s.strip().replace('"', '')
    if "'" in s:
        f, i = s.split("'"); return int(f) * 12 + float(i or 0)
    return float(s)


_CSV = {}
def rows(pos):
    if pos not in _CSV:
        out = {}
        with open(os.path.join(ROOT, 'weekly', pos + '.csv'), newline='') as fh:
            for r in csv.DictReader(fh):
                out[(int(r['grade']), int(r['week']))] = r
        _CSV[pos] = out
    return _CSV[pos]


def col(r, mid, key):
    v = r.get(f'{mid}_{key}')
    if v in (None, ''): return None
    return parse_ht(v) if mid == 'height' else float(v)


def phase_key(p): return 'In-season' if p.startswith('In-season') else 'Base' if p.startswith('Base') else 'Build' if p.startswith('Build') else 'Peak'


def contact_phase(week):                                       # rough FBS calendar by week of the school year
    if week <= 4: return 'dead_period'
    if week <= 17: return 'in_season' if week <= 14 else 'postseason'
    if week <= 22: return 'dead_period'
    if week <= 43: return 'spring_ball' if week >= 34 else 'offseason'
    return 'summer_camps' if week <= 47 else 'quiet_period'


def gpa_idx(g): return 0 if g < 2.3 else 1 if g < 3.0 else 2 if g < 3.5 else 3


def new_player(pos, rng, **kw):
    mets = EXPORT['positions'][pos]; K = len(mets); rho = SIM['rho']
    g = rng.standard_normal(); s = PlayerState(position=pos)
    s.u0 = np.sqrt(rho) * g + np.sqrt(1 - rho) * rng.standard_normal(K); s.dev = rng.standard_normal(K)
    s.talent = rng.standard_normal()
    gp = rng.choice(4, p=[0.08, 0.35, 0.35, 0.22]); s.core_gpa = [2.1, 2.65, 3.25, 3.7][gp] + rng.normal(0, 0.1)
    s.honors_idx = int(rng.choice(3, p=[0.85, 0.11, 0.04])); s.ncaa_registered = False
    s.wingspan_in = 0.0
    for k, v in kw.items(): setattr(s, k, v)
    return s


def metric_values(s, grade, week, noise_sd=0.0, rng=None):
    mets = EXPORT['positions'][s.position]
    lam_prev = LAMBDA.get(grade - 1, 0.35); lam = LAMBDA[grade]
    lam_t = lam_prev + (lam - lam_prev) * np.cumsum(SWN)[week - 1]
    out = {}
    for k, m in enumerate(mets):
        c = 0.0 if m['id'] == 'height' else s.c_train
        z = lam_t * s.u0[k] + math.sqrt(max(0, 1 - lam_t ** 2)) * s.dev[k] + c
        if noise_sd and rng is not None: z += rng.normal(0, noise_sd)
        out[m['id']] = m['popMean'][str(grade)][week - 1] + m['dir'] * m['sd'] * z
    return out


def step(s, row, rng, adherence_mult=1.0):
    """Advance one week. Mutates and returns the state."""
    g, w = s.current_grade, (s.week_index - 1) % 52 + 1
    ph = phase_key(row['phase']); test = bool(row['test_week']); deload = bool(row['deload'])
    adh = float(np.clip(s.weekly_adherence * adherence_mult * (1.0 - 0.05 * (g - 9)) + rng.normal(0, 0.08), 0, 1))
    s.season_phase = contact_phase(w)
    healthy = s.injury_status == 'healthy'
    # injury and fatigue
    if s.injury_weeks_left > 0:
        s.injury_weeks_left -= 1; s.injury_status = 'out_weeks' if s.injury_weeks_left > 1 else 'niggle'
        if s.injury_weeks_left == 0: s.injury_status = 'healthy'
        s.fatigue = max(0, s.fatigue - 6)
    else:
        sleep = 0.25 + 0.75 * adh                                     # share of the 8.5-9.5 h sleep target actually hit
        decay = SIM['decay_deload'] if deload else SIM['decay_good_sleep'] + (SIM['decay_poor_sleep'] - SIM['decay_good_sleep']) * (1 - sleep)
        noise = SIM['load_noise_planned'] + (SIM['load_noise_unplanned'] - SIM['load_noise_planned']) * (1 - adh)
        mult = float(np.exp(rng.normal(0, noise)))
        load = SIM['load'][ph] * (0.45 if deload else 1.0) * mult * (0.7 + 0.3 * adh)
        spike = load > SIM['spike_ratio'] * s.chronic_load
        s.chronic_load = 0.75 * s.chronic_load + 0.25 * load
        s.fatigue = float(np.clip(s.fatigue * decay + load, 0, 100))
        s.injury_risk = SIM['injury_base'] * (1 + SIM['injury_fatigue_slope'] * max(0, s.fatigue - 40) / 10) * (SIM['injury_spike_mult'] if spike else 1.0) * (1 - SIM['injury_mobility_cut'] * adh)
        s.injury_risk = float(min(s.injury_risk, 0.2))
        if rng.random() < s.injury_risk:
            s.injury_weeks_left = int(rng.integers(*SIM['injury_weeks'])) + 1; s.injury_status = 'out_weeks'
            if s.injury_weeks_left <= 2: s.injury_status = 'minor_soreness'
            if g >= 11 and s.injury_weeks_left >= 4: s.injured_ever_limiting = True
        elif s.fatigue > 62: s.injury_status = 'niggle'
        else: s.injury_status = 'healthy'
    s.recovery_score = 100 - s.fatigue
    # training: effect per week scaled by adherence, season weight and fatigue penalty; nothing while out
    if s.injury_status != 'out_weeks':
        fp = 1.0 - 0.5 * max(0, s.fatigue - 55) / 45
        base = SHARE[g] * SWN[w - 1] * adh * fp
        s.c_train += SIM['e_phys'] * base; s.c_skill += SIM['e_skill'] * base
        s.position_skill_rating = float(np.clip(s.position_skill_rating + 0.9 * adh * base * 52 * 0.25, 0, 100))
        s.practice_effort_rating = float(np.clip(0.9 * s.practice_effort_rating + 0.1 * (40 + 55 * adh), 0, 100))
    # observed metrics; weight moves toward its target at no more than the lean-gain cap
    vals = metric_values(s, g, w, noise_sd=0.15 if test else 0.0, rng=rng)
    if test or not s.metrics: s.metrics = {k: v for k, v in vals.items() if k not in ('weight', 'height')} | {k: s.metrics.get(k, vals[k]) if not test else vals[k] for k in ('weight', 'height') if k in vals}
    if 'height' in vals: s.height_in = vals['height']
    if 'weight' in vals:
        tgt = vals['weight']; cap = SIM['lean_gain_cap_lbs_week']
        s.weight_lbs = tgt if s.week_index == 1 else s.weight_lbs + float(np.clip(tgt - s.weight_lbs, -2 * cap, cap))
    # film and highlights
    s.highlight_quality_score = float(np.clip(0.97 * s.highlight_quality_score + 0.03 * (25 + 0.5 * s.position_skill_rating + 25 * adh), 0, 100))
    s.full_game_tape_ready = s.full_game_tape_ready or (ph == 'In-season' and w >= 8 and adh > 0.4)
    s.verified_numbers = s.verified_numbers or (test and adh > 0.5 and g >= 10)
    # academics (semester ends at weeks 19 and 41)
    if w in (19, 41):
        tgt = 0.0 + s.core_gpa + SIM['gpa_target_gain'] * (adh - 0.3) / 10 * (g < 12)
        sem = float(np.clip(tgt + rng.normal(0, SIM['gpa_sem_sd']), 1.0, 4.0))
        n = s.core_credits_completed / 2 + 1
        s.core_gpa = float((s.core_gpa * (n - 1) + sem) / n) if n > 1 else sem
        if rng.random() < 0.88 + 0.1 * adh: s.core_credits_completed += 2
        else: s.core_credits_completed += 1
    s.ten_seven_met = s.core_credits_completed >= 10 or (s.current_grade < 12 and s.core_credits_completed >= 2 * (s.current_grade - 9) * 1.2)
    s.eligibility_flag = ('ineligible' if (g == 12 and (s.core_gpa < 2.3 or s.core_credits_completed < 10)) else
                          'at_risk' if (s.core_gpa < 2.5 or (g >= 11 and s.core_credits_completed < 2 * (g - 9) * 1.2)) else 'eligible')
    # recruiting
    if g >= SIM['outreach_start_grade'] and s.season_phase != 'dead_period':
        sends = adh * (1 if g == 10 else 2)
        s.target_schools_count = int(min(60, s.target_schools_count + max(0, rng.poisson(sends * 0.9))))
        s.outreach_consistency = 0.9 * s.outreach_consistency + 0.1 * adh
    if g >= 10 and w in SIM['camp_weeks'] and rng.random() < 0.2 + 0.5 * adh:
        s.camps_done += 1; s.camp_exposure_score = min(100, s.camp_exposure_score + 14)
    s.camp_exposure_score *= 0.995
    pillars = pillar_scores(s, row)
    s.coach_interest_level = float(np.clip(0.9 * s.coach_interest_level + 0.1 * (40 * pillars['measurables'] + 25 * pillars['film'] + 15 * pillars['outreach'] + 20 * s.camp_exposure_score / 100) * 1.3, 0, 100))
    if rng.random() < SIM['social_flag_p'] * (1.5 - adh): s.social_red_flag = True
    s.bottleneck = min(pillars, key=pillars.get)
    s.week_index += 1
    if w == 52: s.current_grade = min(12, s.current_grade + 1)
    return s


def pillar_scores(s, row):
    """0-1 per pillar. measurables = share of metrics at or above the D1 25th-percentile pace line for this week."""
    g, w = s.current_grade, int(row['week'])
    ok = n = 0
    vals = metric_values(s, g, w)
    for m in EXPORT['positions'][s.position]:
        if m['id'] == 'height': continue
        p25 = col(row, m['id'], 'd1_p25'); fl = col(row, m['id'], 'd1_floor_p10')
        if p25 is None: continue
        n += 1; ok += 1.0 if m['dir'] * (vals[m['id']] - p25) >= 0 else (0.5 if m['dir'] * (vals[m['id']] - fl) >= 0 else 0.0)
    meas = ok / n if n else 0.5
    film = 0.5 * s.highlight_quality_score / 100 + 0.3 * s.position_skill_rating / 100 + 0.2 * float(s.full_game_tape_ready)
    acad = float(np.clip((s.core_gpa - 2.0) / 1.5, 0, 1)) * (0.4 if s.eligibility_flag == 'ineligible' else 0.75 if s.eligibility_flag == 'at_risk' else 1.0)
    outreach = 0.5 if g < SIM['outreach_start_grade'] else float(np.clip(0.6 * s.outreach_consistency + 0.4 * min(1, s.target_schools_count / 40), 0, 1))
    health = float(np.clip(1 - 0.8 * np.clip((s.fatigue - 30) / 50, 0, 1) - (0.45 if s.injury_status == 'out_weeks' else 0.25 if s.injury_status in ('niggle', 'minor_soreness') else 0.0), 0, 1))
    return dict(measurables=meas, film=film, academics=acad, outreach=outreach, health=health)


def final_score(s):
    mets = EXPORT['positions'][s.position]
    vals = metric_values(s, 12, 52)
    w = np.array([m['w'] for m in mets]); z = []
    for k, m in enumerate(mets):
        z.append(m['dir'] * (vals[m['id']] - m['popMean']['12'][51]) / m['sd'])
    z = np.clip(np.array(z), -3, 3.5)
    var = (w ** 2).sum() + SIM['rho'] * (np.outer(w, w).sum() - (w ** 2).sum())
    meas = (z * w).sum() / np.sqrt(var)
    ms = SIM['measured_share']
    score = math.sqrt(ms) * meas + math.sqrt(1 - ms) * (s.talent + s.c_skill)
    cores_on = 1 if s.ten_seven_met and s.eligibility_flag != 'ineligible' else 0
    ver = 1 if s.verified_numbers else 0
    camps = 0 if s.camps_done == 0 else 1 if s.camps_done <= 2 else 2
    outr = 0 if s.target_schools_count < 10 else 1 if s.target_schools_count < 40 else 2
    inj = 1 if s.injured_ever_limiting else 0
    lnf = LNLR['gpa'][gpa_idx(s.core_gpa)] + LNLR['cores'][cores_on] + LNLR['honors'][s.honors_idx] + LNLR['verified'][ver] + LNLR['camps'][camps] + LNLR['outreach'][outr] + LNLR['injury'][inj]
    if s.social_red_flag: lnf += math.log(0.8)
    elig = s.eligibility_flag != 'ineligible' and s.core_gpa >= 2.3
    return score + SIM['factor_scale'] * lnf, elig


def run_one(pos, adherence, seed, init=None, collect=False):
    rng = np.random.default_rng(seed)
    s = new_player(pos, rng, weekly_adherence=adherence, **(init or {}))
    R = rows(pos); weekly = []
    for wi in range(208):
        g = 9 + wi // 52; w = wi % 52 + 1
        step(s, R[(g, w)], rng)
        if collect: weekly.append((wi + 1, s.bottleneck, round(s.fatigue, 1), s.injury_status, round(s.coach_interest_level, 1)))
    return s, weekly


_TH = {}
def thresholds(pos, n=4000):
    """Score cut-offs from a no-adherence reference population so the control rates match NCAA base rates."""
    if pos not in _TH:
        sc = []
        for i in range(n):
            s, _ = run_one(pos, 0.0, 10_000_000 + i); v, e = final_score(s)
            if e: sc.append(v)
        sc = np.sort(np.array(sc))[::-1]
        _TH[pos] = {k: sc[int(q * n) - 1] for k, q in LEVEL_Q.items()}
    return _TH[pos]


def tier_of(score, elig, th):
    if not elig: return 'no_college_football'
    if score >= th['p4']: return 'p4_scholarship'
    if score >= th['fbs']: return 'g5_scholarship'
    if score >= th['d1']: return 'fcs_scholarship'
    if score >= th['ncaa']: return 'pwo_or_d2_d3'
    return 'no_college_football'


def simulate_prospect(pos, adherence, runs=500, seed=None, init=None):
    seed = SIM['rng_seed'] if seed is None else seed
    th = thresholds(pos); counts = dict.fromkeys(TIERS, 0); bn = dict.fromkeys(PILLARS, 0); bn_early = dict.fromkeys(PILLARS, 0)
    for r in range(runs):
        s, wk = run_one(pos, adherence, seed * 1000 + r, init=init, collect=True)
        v, e = final_score(s); counts[tier_of(v, e, th)] += 1
        for _, b, *_ in wk: bn[b] += 1
        bn_early[wk[51][1]] += 1
    return dict(position=pos, adherence=adherence, runs=runs,
                offer_probability_by_tier={k: counts[k] / runs for k in TIERS},
                p_d1_or_better=sum(counts[k] for k in TIERS[:3]) / runs,
                bottleneck_share_of_weeks={k: bn[k] / (208 * runs) for k in PILLARS},
                bottleneck_at_end_of_grade_9={k: bn_early[k] / runs for k in PILLARS})


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--position', default='DB'); ap.add_argument('--runs', type=int, default=500)
    ap.add_argument('--adherence', type=float, default=0.8); ap.add_argument('--seed', type=int, default=500)
    a = ap.parse_args()
    pos = ALIAS.get(a.position, a.position); SIM['rng_seed'] = a.seed
    out = {'control (adherence 0)': simulate_prospect(pos, 0.0, a.runs), f'playbook (adherence {a.adherence})': simulate_prospect(pos, a.adherence, a.runs)}
    print(json.dumps(out, indent=1))
    json.dump(out, open(os.path.join(ROOT, 'simulation', f'weekly_{a.position}.json'), 'w'), indent=1)


if __name__ == '__main__':
    main()
