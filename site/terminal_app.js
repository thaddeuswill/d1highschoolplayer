(function () {
  'use strict';
  const M = window.D1Model, PF = window.PosFit, CC = window.CampCheck;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const POS_LIST = ['QB', 'RB', 'WR', 'TE', 'OL', 'DL', 'LB', 'DB', 'K', 'P', 'LS'];
  const KEY = 'tm_v1';
  const mem = {}; const ls = { get(k) { try { return localStorage.getItem(k); } catch (e) { return mem[k] || null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) { mem[k] = v; } } };
  const FACT = [['gpa', 'CORE GPA BAND (auto from slider)'], ['honors', 'RECOGNITION / PRODUCTION'], ['verified', 'HOW NUMBERS WERE MEASURED'], ['camps', 'CAMPS WITH D1 STAFF'], ['outreach', 'PERSONALIZED OUTREACH'], ['injury', 'HEALTH']];
  const HAND_ADJ = 0.24;
  const SW = []; for (let w = 1; w <= 52; w++) SW.push(M.seasonWeight(w)); const SWS = SW.reduce((a, b) => a + b, 0);
  const CUM = []; SW.reduce((a, v, i) => (CUM[i] = a + v, a + v), 0);
  const SHARE = { 9: 0.36, 10: 0.36, 11: 0.28, 12: 0.08 };
  const E_PHYS = 0.25;
  const share = (g, w) => { let s = 0; for (let k = 9; k < g; k++) s += SHARE[k]; return s + SHARE[g] * (CUM[w - 1] / SWS); };
  const CAL = [['2026-08-01', '2026-08-31', 'DEAD'], ['2026-09-01', '2026-11-29', 'EVALUATION'], ['2026-11-30', '2026-12-31', 'DEAD'], ['2027-01-01', '2027-01-13', 'QUIET'], ['2027-01-14', '2027-01-31', 'CONTACT'], ['2027-02-01', '2027-02-28', 'DEAD'], ['2027-03-01', '2027-03-28', 'QUIET'], ['2027-03-29', '2027-05-23', 'CONTACT'], ['2027-05-24', '2027-06-02', 'DEAD'], ['2027-06-03', '2027-06-27', 'QUIET'], ['2027-06-28', '2027-08-31', 'DEAD']];
  const CALCOL = { DEAD: 'var(--sig-red)', EVALUATION: 'var(--sig-amber)', QUIET: 'var(--sig-amber)', CONTACT: 'var(--sig-green)' };
  const calFor = (w) => { const d = new Date(Date.UTC(2026, 7, 3 + (w - 1) * 7)).toISOString().slice(0, 10); const c = CAL.find((x) => d >= x[0] && d <= x[1]); return c ? c[2] : 'DEAD'; };
  const nowWeek = () => { const n = new Date(); const y = n.getMonth() >= 7 ? n.getFullYear() : n.getFullYear() - 1; return Math.max(1, Math.min(52, Math.floor((n - new Date(y, 7, 1)) / (7 * 864e5)) + 1)); };
  const NOW = nowWeek();
  const fmtV = (m, v) => { if (v == null || Number.isNaN(v)) return '–'; if (m.id === 'height') return M.fmtHt(v); const dp = m.step < 0.2 ? 2 : m.step < 0.9 ? 1 : 0; return (m.unit === '%' ? Math.min(100, v) : v).toFixed(dp); };
  const pctS = (p) => (p < 0.001 ? '<0.1' : p < 0.1 ? (p * 100).toFixed(1) : (p * 100).toFixed(p < 0.995 ? 1 : 0));
  const gpaIdx = (g) => (g < 2.3 ? 0 : g < 3.0 ? 1 : g < 3.5 ? 2 : 3);
  const posM = (pos) => M.POSITIONS[pos].metrics;
  const popAt = (m, g, w) => M.popMean(m, g, w);
  const rangeAt = (m, g, w, lv) => M.prospectRange(m, g, w, lv || 'd1');
  const clone = (o) => JSON.parse(JSON.stringify(o));

  // ----- state
  function newProspect() { return { name: 'PROSPECT 01', pos: 'WR', grade: 11, week: 36, vals: {}, wing: {}, gpa: 3.2, fac: { honors: 0, verified: 1, camps: 0, outreach: 1, injury: 0 }, offers: { p4: 0, g5: 0, fcs: 0, other: 0 }, adh: 70, comp: 1, prod: 50, stats: '', timing: 'laser', film: true, school: '', coach: '', hudl: '' }; }
  const DEFAULT = () => ({ tab: 'simulator', dark: false, p: newProspect(), baseline: null, chartMetric: null, aud: 'all', ncaa: { eng: 2.0, math: 2.0, sci: 1.0, other: 3.0 }, led: { week: NOW, grade: 11, pos: 'WR' }, checks: {}, results: {}, roster: null, rsort: { k: 'd1', d: -1 }, guide: 'RM' });
  let S = DEFAULT();
  try { const j = JSON.parse(ls.get(KEY)); if (j && j.p) { S = Object.assign(DEFAULT(), j); S.p = Object.assign(newProspect(), j.p); } } catch (e) { /* defaults */ }
  const save = () => ls.set(KEY, JSON.stringify(S));
  let D = null, MAN = null, GUIDES = null;

  // ----- model glue
  const mapIdx = () => ({ gpaIdx: gpaIdx(S.p.gpa), coresIdx: coresOnPace(S.p.grade) ? 1 : 0, honorsIdx: S.p.fac.honors, verifiedIdx: S.p.timing === 'hand' ? 0 : S.p.fac.verified, campsIdx: S.p.fac.camps, outreachIdx: S.p.fac.outreach, injuryIdx: S.p.fac.injury });
  function valuesOf(p) {
    const out = {}; const vs = p.vals[p.pos] || {};
    posM(p.pos).forEach((m) => { let v = vs[m.id]; if (v == null || Number.isNaN(v)) v = popAt(m, p.grade, p.week); out[m.id] = v; });
    return out;
  }
  function inputOf(p, over) {
    const v = valuesOf(p); const raw = Object.assign({}, v);
    if (p.timing === 'hand' && v.forty != null) v.forty += HAND_ADJ;
    const idx = mapIdxFor(p);
    const q = (over && over.prod != null) ? Object.assign({}, p, { prod: over.prod }) : p; return Object.assign({ position: p.pos, grade: p.grade, week: p.week, values: v, offers: Object.assign({}, p.offers), _raw: raw, _prodLn: prodLn(q) }, idx, over || {});
  }
  function mapIdxFor(p) { return { gpaIdx: gpaIdx(p.gpa), coresIdx: p.coresPace === false ? 0 : (p === S.p ? (coresOnPace(p.grade) ? 1 : 0) : 1), honorsIdx: p.fac.honors, verifiedIdx: p.timing === 'hand' ? 0 : p.fac.verified, campsIdx: p.fac.camps, outreachIdx: p.fac.outreach, injuryIdx: p.fac.injury }; }
  // ----- competition tier + varsity production (plan rules; every number here is an assumption, see the note on the page)
  const TIERS = [{ k: '1A-2A', m: 0.78 }, { k: '3A-4A', m: 1.00 }, { k: '5A-6A', m: 1.12 }, { k: '7A / NATL', m: 1.24 }];
  const tierOf = (p) => TIERS[p.comp == null ? 1 : p.comp] || TIERS[1];
  const prodOf = (p) => (p.prod == null ? 50 : p.prod);
  const PROD_POS = ['QB', 'RB', 'WR', 'TE', 'OL', 'DL', 'LB', 'DB'];
  // stat anchors per position: [label, value at index 0, value at index 75 (the D1-translatable line), decimals, cap]
  const PSTAT = {
    QB: [['COMP %', 44, 62, 0, 80], ['YPA', 5.0, 8.2, 1, 12], ['TD:INT', 0.8, 3.0, 1, 9]], RB: [['RUSH YDS', 400, 1500, 0, 3500], ['YPC', 3.6, 6.2, 1, 10], ['TD', 3, 22, 0, 45]],
    WR: [['REC YDS', 120, 1050, 0, 2500], ['TD', 0, 10, 0, 28], ['YPR', 9.5, 15.5, 1, 26]], TE: [['REC YDS', 40, 620, 0, 1500], ['TD', 0, 8, 0, 20], ['YPR', 8.0, 13.5, 1, 22]],
    OL: [['PANCAKES/GM', 0.3, 3.0, 1, 7], ['SACK-FREE %', 80, 96, 0, 100]], DL: [['TFL', 1, 18, 0, 40], ['SACKS', 0, 9, 1, 25]],
    LB: [['SOLO TKL', 20, 85, 0, 160], ['TFL', 1, 12, 0, 30], ['MISSED TKL %', 20, 8, 0, 0]], DB: [['PBU', 0, 9, 0, 25], ['INT', 0, 3, 0, 12], ['COMP % ALLOWED', 62, 42, 0, 20]]
  };
  const pstats = (pos, idx) => (PSTAT[pos] || []).map(([l, a, b, dp, cap]) => { let v = a + (b - a) * (idx / 75); v = b > a ? Math.min(v, cap) : Math.max(v, cap); return `${dp ? v.toFixed(dp) : Math.round(v).toLocaleString('en-US')} ${l}`; });
  const weightedProd = (p) => Math.min(100, prodOf(p) * tierOf(p).m);
  const PROD_BETA = 0.7;   // max swing about exp(+-0.7), diminishing above 75 (tanh)
  function prodLn(p, wOverride) {
    if (!PROD_POS.includes(p.pos)) return 0;
    const w = wOverride != null ? wOverride : weightedProd(p); let ln = PROD_BETA * Math.tanh((w - 50) / 32);
    const blocked = gpaIdx(p.gpa) === 0 || (p.grade >= 10 && !p.film);   // stats never override an academic disqualifier or missing film
    if (blocked) ln = Math.min(ln, 0);
    if (p.grade === 9) ln *= 0.5;   // freshman and JV production carries little weight
    return ln;
  }
  const sig = (x) => 1 / (1 + Math.exp(-x)), lgt = (x) => Math.log(x / (1 - x));
  function PROB(inp) {
    const r = M.probabilities(inp), ln = inp._prodLn || 0; if (!ln) return r;
    const sh = (x, f) => sig(lgt(Math.min(0.999999, Math.max(1e-9, x))) + ln * f);
    const q = Object.assign({}, r.p); q.ncaa = sh(q.ncaa, 0.5); q.d1 = Math.min(q.ncaa, sh(q.d1, 1)); q.fbs = Math.min(q.d1, sh(q.fbs, 1.15)); q.p4 = Math.min(q.fbs, sh(q.p4, 1.3));
    return Object.assign({}, r, { p: q, prodLn: ln });
  }
  const tiers = (r) => { const p = r.p; return { p4: p.p4, g5: Math.max(0, p.fbs - p.p4), fcs: Math.max(0, p.d1 - p.fbs), pwo: Math.max(0, p.ncaa - p.d1), none: Math.max(0, 1 - p.ncaa), d1: p.d1, ncaa: p.ncaa, fbs: p.fbs }; };
  const evalP = (p, over) => { const inp = inputOf(p, over); const r = PROB(inp); return { inp, r, t: tiers(r) }; };
  function projected(p, adhOverride) {   // plan projection: remaining training share x adherence x 0.25 sd on every non-height metric, evaluated in the spring of grade 12
    const e = evalP(p); const used = share(p.grade, p.week); const rem = Math.max(0, 1 - used);
    const v = {}; posM(p.pos).forEach((m) => { const x = e.inp.values[m.id]; v[m.id] = m.id === 'height' ? x : x + m.dir * m.sd * E_PHYS * ((adhOverride == null ? p.adh : adhOverride) / 100) * rem; });
    return PROB(Object.assign({}, e.inp, { grade: 12, week: 47, values: v }));
  }

  // ----- NCAA core audit
  const CORE = [['eng', 'ENGLISH', 4, 'E/M/S'], ['math', 'MATH (ALG 1+)', 3, 'E/M/S'], ['sci', 'SCIENCE', 2, 'E/M/S'], ['other', 'SOCIAL SCIENCE + OTHER CORE', 7, '']];
  const REQ_AT_START = { 9: 0, 10: 3, 11: 6.5, 12: 10 };
  function coreCounts() { const n = S.ncaa; const ems = Math.min(n.eng, 4) + Math.min(n.math, 3) + Math.min(n.sci, 2); const total = ems + Math.min(n.other, 7); return { ems, total }; }
  function coresOnPace(g) { const c = coreCounts(); return c.total >= REQ_AT_START[g] - 0.01 && (g < 12 || c.ems >= 7 - 0.01); }

  // ----- bottleneck
  function bottleneck(p) {
    const e = evalP(p), v = e.inp.values, raw = e.inp._raw, issues = [], g = p.grade, w = p.week;
    if (gpaIdx(p.gpa) === 0) issues.push({ sev: 100, code: `CORE GPA ${p.gpa.toFixed(2)}`, msg: 'BELOW THE 2.3 D1 MINIMUM: NOT ON TRACK TO QUALIFY · TUTOR PLAN AND COUNSELOR THIS WEEK' });
    if (p === S.p && !coresOnPace(g)) issues.push({ sev: 95, code: 'CORE COURSES BEHIND', msg: `NEED ${REQ_AT_START[g]} CORES BEFORE GRADE ${g} STARTS · AUDIT SHOWS ${coreCounts().total.toFixed(1)} · FIX ON THE MANUAL TAB` });
    if (p.fac.injury) issues.push({ sev: 88, code: 'INJURY LIMITING TRAINING', msg: 'FOLLOW THE LOWER-WEEK VERSION UNTIL CLEARED · TRAINER FIRST, TESTING SECOND' });
    if (g >= 10 && !p.film) issues.push({ sev: 90, code: 'MISSING VARSITY FILM', msg: 'BUILD THE 30-SECOND OPEN (BEST 5–8 PLAYS) AND TWO FULL-GAME CUTUPS' });
    if (p.timing === 'hand') issues.push({ sev: 85, code: 'HAND-TIMED 40 (+0.24S ADJ.)', msg: `RAW ${fmtV({ id: 'forty', step: 0.01 }, raw.forty)}S TREATED AS ${fmtV({ id: 'forty', step: 0.01 }, v.forty)}S · GET A LASER TIME AT A TEST WEEK` });
    posM(p.pos).forEach((m) => {
      if (m.id === 'height') return;
      const rg = rangeAt(m, g, w), miss = m.dir * (rg.p25 - v[m.id]) / m.sd;   // sd units below the D1 25th-percentile line
      if (miss > 0.05) issues.push({ sev: Math.min(99, 50 + miss * 55), code: `${m.label.toUpperCase()} −${miss.toFixed(1)} SD`, msg: `${fmtV(m, v[m.id])} ${m.unit.toUpperCase()} TRAILS THE D1 25TH-PERCENTILE LINE ${fmtV(m, rg.p25)} FOR GRADE ${g} WK ${w} · SEE SKILL TRAINING AND LIFT BLOCKS` });
    });
    if (PROD_POS.includes(p.pos) && g >= 10) {
      const wp = weightedProd(p), t = tierOf(p);
      if (wp < 40) issues.push({ sev: 70, code: `LOW VARSITY PRODUCTION ${wp.toFixed(0)}`, msg: `WEIGHTED INDEX ${wp.toFixed(0)} (${prodOf(p)} × ${t.m.toFixed(2)} FOR ${t.k}) · START ON VARSITY, FILM EVERY GAME, LOG STATS WEEKLY` });
      if (t.m < 1 && prodOf(p) >= 60 && (p.timing === 'hand' || !p.fac.verified)) issues.push({ sev: 84, code: 'SMALL-SCHOOL STATS UNVERIFIED', msg: `${t.k} PRODUCTION NEEDS A LASER 40 AND CAMP 1-ON-1 TAPE BEFORE D1 STAFFS TRUST IT` });
      const f40 = posM(p.pos).find((m) => m.id === 'forty');
      if (f40 && prodOf(p) >= 75 && f40.dir * (rangeAt(f40, g, w).p25 - v.forty) / f40.sd > 0.05) issues.push({ sev: 96, code: 'SPEED, NOT STATS, IS THE BLOCKER', msg: `PRODUCTION ${prodOf(p)} IS STRONG BUT THE 40 (${fmtV(f40, v.forty)}S) TRAILS THE D1 25TH-PERCENTILE LINE · TRAIN SPEED AND GET A LASER TIME` });
    }
    if (g >= 10 && p.fac.outreach === 0) issues.push({ sev: 66, code: 'LOW OUTREACH', msg: 'FEWER THAN 10 SCHOOLS CONTACTED · BUILD A 40-SCHOOL LIST AND SEND PERSONAL EMAILS' });
    if (g >= 11 && p.fac.camps === 0) issues.push({ sev: 64, code: 'NO CAMPS WITH D1 STAFF', msg: 'PICK COLLEGE-HOSTED CAMPS AT TARGET SCHOOLS · USE THE CAMP CHECK ON THE MANUAL TAB' });
    if (p.adh < 60) issues.push({ sev: 62, code: `ADHERENCE ${p.adh}%`, msg: 'THE PLAN ONLY WORKS IF THE WEEKLY LINE IS DONE · RAISE TO 80%+ BEFORE ADDING ANYTHING' });
    if (!issues.length) return { clear: true, code: 'NO CRITICAL BOTTLENECK', msg: 'EVERY METRIC IS AT OR ABOVE THE D1 25TH-PERCENTILE LINE AND THE ACADEMIC AND EXPOSURE FACTORS ARE IN PLACE · KEEP THE WEEKLY LINE' };
    issues.sort((a, b) => b.sev - a.sev); return { clear: false, code: issues[0].code, msg: issues[0].msg };
  }

  // ----- header telemetry
  function renderTelemetry(e) {
    const p = S.p, m0 = posM(p.pos).find((m) => m.id === 'forty') || posM(p.pos)[0];
    $('tel-name').textContent = `${p.name.toUpperCase()} · ${p.pos}`;
    const cwk = S.tab === 'ledger' ? S.led.week : p.week, cal = calFor(cwk); const wEl = $('tel-window'); wEl.textContent = `${cal} · WK ${cwk}`; wEl.style.color = CALCOL[cal];
    $('tel-m-label').textContent = (m0.id === 'forty' ? (p.timing === 'hand' ? 'ADJUSTED 40-YD' : 'VERIFIED 40-YD') : m0.label.toUpperCase());
    $('tel-forty').innerHTML = `${fmtV(m0, e.inp.values[m0.id])}<span class="unit">${m0.unit.toUpperCase()}${m0.id === 'forty' ? ' · ' + p.timing.toUpperCase() : ''}</span>`;
    const g = $('tel-gpa'); g.innerHTML = `${p.gpa.toFixed(2)}<span class="unit">${p.gpa >= 2.3 ? 'QUALIFIER' : 'AT RISK'}</span>`; g.style.color = p.gpa >= 2.3 ? 'var(--ink-primary)' : 'var(--sig-red)';
    $('tel-adh').innerHTML = `${p.adh}%<span class="unit">WK ${String(S.led.week).padStart(2, '0')}</span>`;
    const d = $('tel-d1'); d.textContent = pctS(e.t.d1) + '%'; d.style.color = e.t.d1 >= 0.75 ? 'var(--sig-green)' : e.t.d1 >= 0.1 ? 'var(--sig-amber)' : 'var(--ink-primary)';
  }

  // ----- 01 estimator
  function buildPosStrip() {
    $('pos-strip').innerHTML = POS_LIST.map((k) => `<button class="pos-btn ${S.p.pos === k ? 'active' : ''}" data-act="pos" data-pos="${k}">${k}</button>`).join('');
  }
  function buildSliders() {
    const p = S.p, vals = valuesOf(p); let h = '';
    posM(p.pos).forEach((m) => {
      const a = popAt(m, 9, 1), b = popAt(m, 12, 52), lo = Math.min(a, b) - 3.3 * m.sd, hi = Math.max(a, b) + 3.3 * m.sd;
      const step = m.id === 'height' ? 0.5 : m.step; const lo2 = m.id === 'height' ? Math.floor(lo) : lo, v = vals[m.id];
      h += `<div class="field-group"><div class="field-header"><label class="field-label" for="sl_${m.id}">${esc(m.label.toUpperCase())}${m.dir < 0 ? ' (LOWER IS BETTER)' : ''}</label><span id="out_${m.id}" class="field-readout">${fmtV(m, v)}<span class="unit">${m.id === 'height' ? 'FT-IN' : esc(m.unit.toUpperCase())}</span></span></div>
        <input id="sl_${m.id}" data-m="${m.id}" type="range" min="${Math.max(0, lo2).toFixed(2)}" max="${hi.toFixed(2)}" step="${step}" value="${v}" /></div>`;
    });
    $('metric-sliders').innerHTML = h;
    $('metric-sliders').querySelectorAll('input[type=range]').forEach((el) => el.addEventListener('input', () => { (S.p.vals[S.p.pos] = S.p.vals[S.p.pos] || {})[el.dataset.m] = parseFloat(el.value); const m = posM(S.p.pos).find((x) => x.id === el.dataset.m); $('out_' + m.id).firstChild.textContent = fmtV(m, parseFloat(el.value)); save(); renderEstimator(); }));
    const fs = $('factor-selects'); fs.innerHTML = '';
    FACT.forEach(([k, label]) => {
      if (k === 'gpa') return;
      fs.insertAdjacentHTML('beforeend', `<div class="field-group"><div class="field-header"><label class="field-label" for="f_${k}">${label}</label></div><select id="f_${k}" class="select-input" data-f="${k}">${M.FACTORS[k].map((f, i) => `<option value="${i}">${esc(f[0])}</option>`).join('')}</select></div>`);
      $('f_' + k).value = S.p.fac[k];
    });
    fs.querySelectorAll('select').forEach((el) => el.addEventListener('change', () => { S.p.fac[el.dataset.f] = +el.value; save(); renderEstimator(); }));
  }
  function syncInputs() {
    const p = S.p;
    $('in-name').value = p.name; $('in-grade').value = p.grade; $('in-week').value = p.week;
    const wing = p.wing[p.pos] != null ? p.wing[p.pos] : (valuesOf(p).height || 70) + 2; $('sl-wing').value = wing; $('out-wing').innerHTML = `${M.fmtHt(+wing)}<span class="unit">FT-IN</span>`;
    $('sl-gpa').value = p.gpa; $('out-gpa').innerHTML = `${p.gpa.toFixed(2)}<span class="unit">GPA</span>`;
    $('sl-adh').value = p.adh; $('out-adh').innerHTML = `${p.adh}<span class="unit">%</span>`;
    ['p4', 'g5', 'fcs', 'other'].forEach((k) => { $('o_' + k).value = p.offers[k]; });
    $('sl-prod').value = prodOf(p); if (document.activeElement !== $('out-stats')) $('out-stats').value = p.stats || ''; [0, 1, 2, 3].forEach((i) => $('tier-row').children[i].classList.toggle('active', (p.comp == null ? 1 : p.comp) === i));
    ['laser', 'hand'].forEach((t) => { $('timing-' + t).classList.toggle('active', p.timing === t); $('timing-' + t).setAttribute('aria-pressed', String(p.timing === t)); });
    $('film-yes').classList.toggle('active', p.film); $('film-no').classList.toggle('active', !p.film);
  }
  function wingOf(p) { if (p.wing[p.pos] != null) return +p.wing[p.pos]; const h = valuesOf(p).height; return h != null ? h + 2 : null; }   // default = neutral (+2 in ape index)
  function renderProd() {
    const p = S.p, ok = PROD_POS.includes(p.pos), w = weightedProd(p), t = tierOf(p);
    $('out-prod').innerHTML = `${prodOf(p)}<span class="unit">/ 100</span>`; $('sl-prod').disabled = !ok;
    $('prod-stats').textContent = ok ? '≈ ' + pstats(p.pos, prodOf(p)).join(' · ') : `${p.pos}: PRODUCTION INDEX NOT SCORED (PLACED BY SKILL)`;
    const ln = prodLn(p), blocked = ok && ln === 0 && w > 50;
    $('prod-w').textContent = ok ? `WEIGHTED ${w.toFixed(0)} = ${prodOf(p)} × ${t.m.toFixed(2)} (${t.k}) · ODDS EFFECT ×${Math.exp(ln).toFixed(2)}${blocked ? ' · CAPPED: NEEDS PASSING GPA AND FILM' : ''}${p.grade === 9 ? ' · GRADE 9 COUNTS HALF' : ''}` : '';
  }
  function renderEstimator() {
    const p = S.p, e = evalP(p), pr = projected(p), pt = tiers(pr), p0 = tiers(projected(p, 0));
    $('sim-tag').textContent = `${p.pos} · GR ${p.grade} · WK ${p.week} · ${Math.round(M.RELIABILITY[p.grade] * 100)}% RELIABLE`;
    const cells = [['POWER 4 FBS', 'FULL', 'p4', 'var(--sig-amber)'], ['GROUP OF 5', 'FULL', 'g5', 'var(--sig-blue)'], ['FCS', 'AID', 'fcs', 'var(--sig-green)'], ['D2 / D3 / PWO', 'ROSTER', 'pwo', 'var(--ink-muted)']];
    $('prob-grid').innerHTML = cells.map(([t, tag, k, col]) => `<div class="prob-cell"><div class="prob-tier-tag"><span>${t}</span><span>${tag}</span></div><div class="prob-kpi">${pctS(e.t[k])}<span class="unit">%</span></div><div class="meter-track"><div class="meter-fill" style="width:${Math.max(0.6, e.t[k] * 100)}%;background-color:${col}"></div></div><div class="prob-sub">≈ ${(e.t[k] * 500).toFixed(e.t[k] * 500 < 10 ? 1 : 0)} / 500 · SR YR PLAN ${pctS(pt[k])}%</div></div>`).join('') +
      `<div class="prob-cell" style="grid-column:1/-1"><div class="prob-sub">NO COLLEGE FOOTBALL: ${pctS(e.t.none)}% · ANY NCAA: ${pctS(e.t.ncaa)}% · D1 TOTAL: <b>${pctS(e.t.d1)}%</b> NOW, <b>${pctS(pt.d1)}%</b> AT SENIOR YEAR WITH ${p.adh}% ADHERENCE (PLAN PROJECTION) VS <b>${pctS(p0.d1)}%</b> WITH NO TRAINING GAINS · GRADE ${p.grade} NUMBERS COUNT AT ${Math.round(M.RELIABILITY[p.grade] * 100)}% WEIGHT</div></div>`;
    renderTelemetry(e);
    const b = bottleneck(p), bx = $('bottleneck-box'); bx.classList.toggle('clear', b.clear);
    $('bottleneck-tag').style.color = b.clear ? 'var(--sig-green)' : 'var(--sig-red)'; $('bottleneck-tag').textContent = `BOTTLENECK 01 // ${b.code}`; $('bottleneck-msg').textContent = b.msg;
    // baseline diff
    const bar = $('baseline-diff-bar');
    if (S.baseline) { bar.classList.remove('hidden'); const bs = S.baseline, d = (a, c, dp, u, inv) => { const x = a - c; if (Math.abs(x) < 0.005) return '0'; const good = inv ? x < 0 : x > 0; return `<span style="color:${good ? 'var(--sig-green)' : 'var(--sig-red)'}">${x > 0 ? '+' : '−'}${Math.abs(x).toFixed(dp)}${u}</span>`; };
      $('baseline-diff-metrics').innerHTML = `<span>DIFF VS BASELINE (${esc(bs.name.toUpperCase())}):</span><span>D1 ${d(e.t.d1 * 100, bs.d1 * 100, 1, ' PTS')}</span><span>P4 ${d(e.t.p4 * 100, bs.p4 * 100, 2, ' PTS')}</span>${bs.forty != null && e.inp.values.forty != null ? `<span>40-YD ${d(e.inp.values.forty, bs.forty, 2, 'S', true)}</span>` : ''}${bs.wt != null && e.inp.values.weight != null ? `<span>WT ${d(e.inp.values.weight, bs.wt, 0, ' LB')}</span>` : ''}<span>GPA ${d(p.gpa, bs.gpa, 2, '')}</span><span>PROD ${d(prodOf(p), bs.prod == null ? 50 : bs.prod, 0, '')}</span>`; } else bar.classList.add('hidden');
    renderProd(); renderMaxCalc(); renderBullets(e); renderTraj(e); renderFit(e); renderDx(e); renderTop();
  }
  function renderTop() { $('metric-btns').innerHTML = posM(S.p.pos).filter((m) => m.id !== 'height').map((m) => `<button class="seg-opt ${chartMetric() === m.id ? 'active' : ''}" data-act="cm" data-m="${m.id}">${esc((m.id === 'forty' ? '40-YD' : m.label).toUpperCase())}</button>`).join(''); }
  const chartMetric = () => { const ms = posM(S.p.pos).filter((m) => m.id !== 'height'); return ms.some((m) => m.id === S.chartMetric) ? S.chartMetric : (ms.find((m) => m.id === 'forty') || ms[0]).id; };
  function renderBullets(e) {
    const p = S.p, g = p.grade, w = p.week; $('bench-pos').textContent = p.pos; $('bench-gr').textContent = g; $('bench-wk').textContent = w;
    $('bench-tbody').innerHTML = posM(p.pos).map((m) => {
      const v = e.inp.values[m.id], pop = popAt(m, g, w), fl = rangeAt(m, g, w).floor, q = rangeAt(m, g, w).p25, tg = rangeAt(m, g, w).target, p4 = rangeAt(m, g, w, 'p4').target;
      const span = (p4 - pop) || 1, pos = (x) => Math.max(0, Math.min(100, 8 + ((x - pop) / span) * 84)); const better = (a, b2) => (m.dir > 0 ? a >= b2 : a <= b2);
      const stamp = better(v, p4) ? '<span class="stamp stamp-amber">P4</span>' : better(v, tg) ? '<span class="stamp stamp-blue">D1 TARGET</span>' : better(v, q) ? '<span class="stamp stamp-green">D1 RANGE</span>' : better(v, fl) ? '<span class="stamp stamp-red">NEAR FLOOR</span>' : '<span class="stamp stamp-red">BELOW</span>';
      const delta = m.dir * (v - q);
      return `<tr><td><strong>${esc(m.label.toUpperCase())}</strong></td><td class="num" style="font-weight:700">${fmtV(m, v)}</td><td class="num" style="color:var(--ink-muted)">${fmtV(m, pop)}</td><td class="num" style="color:var(--ink-muted)">${fmtV(m, q)}</td><td class="num" style="color:var(--ink-muted)">${fmtV(m, tg)}</td><td class="num" style="color:var(--ink-muted)">${fmtV(m, p4)}</td>
        <td><div class="bullet-wrap"><div class="bullet-band-g5" style="left:${pos(q)}%;width:${Math.max(2, pos(tg) - pos(q))}%"></div><div class="bullet-bar" style="width:${pos(v)}%"></div><div class="bullet-tick" style="left:${pos(fl)}%;background:var(--sig-green)"></div><div class="bullet-tick" style="left:${pos(tg)}%;background:var(--sig-blue)"></div><div class="bullet-tick" style="left:${pos(p4)}%;background:var(--sig-amber)"></div></div></td>
        <td class="num" style="font-weight:700;color:${delta >= 0 ? 'var(--sig-green)' : 'var(--sig-red)'}">${delta >= 0 ? '+' : '−'}${m.id === 'height' ? Math.abs(delta).toFixed(1) + ' IN' : Math.abs(delta).toFixed(m.step < 0.2 ? 2 : 1) + ' ' + esc(m.unit.toUpperCase())}</td><td>${stamp}</td></tr>`;
    }).join('');
  }
  function renderFit(e) {
    const p = S.p, vals = Object.assign({}, e.inp.values); const wing = wingOf(p);
    const r = PF.fit({ grade: p.grade, week: p.week, values: vals, height: vals.height, wingspan: wing, current: POS_LIST.slice(0, 8).includes(p.pos) ? p.pos : null });
    const top = r.ranked.length ? r.ranked[0].adjusted : 1;
    $('fit-tbody').innerHTML = r.ranked.map((x) => `<tr class="fitrow" ${x.pos === p.pos ? 'style="font-weight:700"' : ''}><td>${x.pos}${x.pos === p.pos ? ' (NOW)' : ''}</td><td style="width:42%"><div class="gbar"><span style="width:${Math.max(2, Math.round(100 * x.adjusted / top))}%"></span></div></td><td class="num">${(100 * x.adjusted).toFixed(1)}%</td><td class="num">${x.gaps.filter((q) => q.ok).length}/${x.gaps.length}</td></tr>`).join('') +
      (r.skippedList.length ? `<tr><td colspan="4" class="note">NOT SCORED: ${r.skippedList.map((x) => esc(x.pos + (x.why ? ' (' + x.why + ')' : ''))).join(', ')}. K, P, LS ARE CHOSEN BY SKILL.</td></tr>` : '') +
      `<tr><td colspan="4" class="note">APE INDEX (WINGSPAN − HEIGHT): ${r.ape == null ? 'ADD WINGSPAN' : (r.ape >= 0 ? '+' : '') + r.ape.toFixed(1) + ' IN' + (p.wing[p.pos] == null ? ' (DEFAULT: SET YOUR REAL WINGSPAN)' : '')}. THROW VELOCITY IS NEEDED TO SCORE QB.</td></tr>`;
    $('fit-advice').textContent = ['K', 'P', 'LS'].includes(p.pos) ? 'Specialists are placed by kicking, punting and snapping skill; keep a field position as a backup.' : r.advice;
  }
  // ----- diagnosis: why D1 is under 50% and what raises it
  const ptsS = (x) => { const v = x * 100; return (v >= 0 ? '+' : '−') + Math.abs(v).toFixed(Math.abs(v) < 1 ? 2 : 1); };
  const HOW = {
    gpa: 'Raise the core GPA one band: tutor plan, weekly grade check, no late work.', cores: 'Audit cores now and fix any gap with credit recovery before the 10/7 deadline.',
    honors: 'Earned on the field: all-conference or all-district production and film that shows it.', verified: 'Get a laser 40 and verified jumps at a credible event in a test week.',
    camps: 'Go to 3 or more college-hosted camps at schools you actually fit (camp check).', outreach: 'Send 40 or more personal emails with the film link, then follow up.',
    injury: 'Follow the lower-week version until cleared; trainer first, testing second.', metric: 'Run the weekly lift and skill blocks for this position; retest at the next test week.'
  };
  function dxRows(p, e) {
    const g = p.grade, w = p.week, d1 = e.t.d1, det = e.r.detail.d1, rho = M.RELIABILITY[g];
    const hasOff = (p.offers.p4 + p.offers.g5 + p.offers.fcs + p.offers.other) > 0, c = hasOff ? 0.3 : 0.5;
    const raw = e.inp._raw, hand = p.timing === 'hand';
    const base = (ov) => evalP(p, ov).r.p.d1;
    const vals = (ch) => Object.assign({}, e.inp.values, ch || {});
    const rows = [];
    // academic and exposure factors
    ['gpa', 'cores', 'honors', 'verified', 'camps', 'outreach', 'injury'].forEach((k) => {
      const cur = e.inp[k + 'Idx'], F = M.FACTORS[k]; let best = 0; F.forEach((f, i) => { if (f[1] > F[best][1]) best = i; }); if (k === 'honors') best = 1;
      if (F[cur][1] >= F[best][1]) return;
      const ov = {}; ov[k + 'Idx'] = best; if (k === 'verified' && hand) ov.values = vals({ forty: raw.forty });
      const gain = base(ov) - d1;
      rows.push({ grp: k === 'honors' ? 'EARNED' : 'FIX NOW', name: { gpa: 'CORE GPA', cores: 'CORE COURSES', honors: 'RECOGNITION', verified: 'VERIFIED NUMBERS', camps: 'D1 CAMPS', outreach: 'OUTREACH', injury: 'HEALTH' }[k], now: F[cur][0], goal: F[best][0], x: F[cur][1], gain, how: HOW[k], tab: k === 'gpa' || k === 'cores' ? 'manual' : 'ledger', ov, order: 0 });
    });
    // athletic metrics
    posM(p.pos).forEach((m) => {
      if (m.id === 'height') return;
      const v = e.inp.values[m.id], tg = rangeAt(m, g, w).target; if (m.dir * (v - tg) >= 0) return;
      const per = det.per.find((x) => x.id === m.id), x = per ? Math.exp(c * rho * per.llr) : 1;
      const gain = base({ values: vals({ [m.id]: tg }) }) - d1;
      rows.push({ grp: 'TRAIN', name: m.label.toUpperCase(), now: `${fmtV(m, v)} ${m.unit}`, goal: `${fmtV(m, tg)} ${m.unit} (D1 target)`, x, gain, how: HOW.metric, tab: 'ledger', order: 1 });
    });
    if (PROD_POS.includes(p.pos) && weightedProd(p) < 75) {
      const t = tierOf(p), need = Math.min(100, Math.ceil(75 / t.m)), gain = base({ prod: need }) - d1;
      rows.push({ grp: 'PRODUCE', name: 'VARSITY PRODUCTION', now: `${prodOf(p)} × ${t.m.toFixed(2)} = ${weightedProd(p).toFixed(0)}`, goal: `weighted 75 (index ${need} at ${t.k}): ${pstats(p.pos, need).join(', ').toLowerCase()}`, x: Math.exp(prodLn(p)), gain, how: 'Win a varsity starting job, play the best schedule you can, film every game and log real stats weekly. Stats cannot lift you past a failing GPA or missing film.', tab: 'ledger', order: 1 });
    }
    rows.sort((a, b) => b.gain - a.gain);
    return rows;
  }
  function renderDx(e) {
    const p = S.p, g = p.grade, w = p.week, d1 = e.t.d1, det = e.r.detail.d1, rho = M.RELIABILITY[g];
    const hasOff = (p.offers.p4 + p.offers.g5 + p.offers.fcs + p.offers.other) > 0, c = hasOff ? 0.3 : 0.5;
    const rows = dxRows(p, e), base = (ov) => evalP(p, ov).r.p.d1, vals = (ch) => Object.assign({}, e.inp.values, ch || {});
    const above = d1 >= 0.5;
    $('dx-head').innerHTML = above ? `<span style="color:var(--sig-green)">ABOVE 50%</span> · D1 ${pctS(d1)}% NOW · THE ITEMS BELOW ARE WHAT WOULD PULL IT BACK DOWN` : `<span style="color:var(--sig-red)">UNDER 50%</span> · D1 ${pctS(d1)}% NOW · ${(50 - d1 * 100).toFixed(1)} POINTS SHORT`;
    $('dx-meter').innerHTML = `<div class="meter-track" style="position:relative;height:10px"><div class="meter-fill" style="width:${Math.max(0.6, d1 * 100)}%;background-color:${above ? 'var(--sig-green)' : 'var(--sig-red)'}"></div><div style="position:absolute;left:50%;top:-3px;bottom:-3px;width:2px;background:var(--ink-primary)"></div></div><div class="prob-sub">BASE RATE 3.0% · YOU ${pctS(d1)}% · THRESHOLD 50%</div>`;
    const why = [];
    why.push(`Only 3.0% of high-school players sign D1, so every profile starts at 3.0% and has to earn its way up.`);
    if (rho < 1) why.push(`Grade ${g} numbers count at ${Math.round(rho * 100)}% weight. Scouts discount young athletes, so the odds move more as you get older.`);
    const worst = rows.filter((r) => r.gain > 0.0005).slice(0, 3);
    if (worst.length) why.push(`Biggest drags on your number: ${worst.map((r) => r.name + ' (' + r.now + ')').join('; ')}.`);
    else why.push('No single factor is dragging the number; the profile is simply not far enough above the typical D1 signee yet.');
    if (!hasOff) why.push('You have no written offers. Offers are the strongest signal in the model, and most of the 50%+ cases include one.');
    $('dx-why').innerHTML = why.map((x) => `<li>${esc(x)}</li>`).join('');
    $('dx-tbody').innerHTML = rows.length ? rows.map((r) => `<tr><td><span class="mono" style="font-size:var(--text-meta);color:var(--ink-muted)">${r.grp}</span><br><b>${esc(r.name)}</b></td><td>${esc(r.now)}</td><td>${esc(r.goal)}</td><td class="num">×${r.x.toFixed(2)}</td><td class="num" style="font-weight:700;color:${r.gain > 0.0005 ? 'var(--sig-green)' : 'var(--ink-muted)'}">${ptsS(r.gain)} PTS</td><td>${esc(r.how)}<div style="margin-top:4px">${r.tab ? ` <button class="btn btn-sm" data-act="tab" data-tab="${r.tab}">${r.tab === 'ledger' ? 'WEEKLY LINE →' : 'OPEN →'}</button>` : ''}</div></td></tr>`).join('') : '<tr><td colspan="6" class="note">Every factor and metric is at or above its goal. Keep the weekly line and protect the numbers.</td></tr>';
    // path to 50%
    const fixes = {}; rows.filter((r) => r.ov && r.grp === 'FIX NOW').forEach((r) => Object.assign(fixes, r.ov));
    const tv = (lv) => { const o = {}; posM(p.pos).forEach((m) => { if (m.id === 'height') return; const t = rangeAt(m, g, w, lv).target, v = e.inp.values[m.id]; o[m.id] = m.dir * (v - t) >= 0 ? v : t; }); return vals(o); };
    const fx = (extra) => Object.assign({}, fixes, extra);
    const withOffer = (k) => Object.assign({}, p.offers, { [k]: (p.offers[k] || 0) + 1 });
    const sc = [
      ['TODAY', d1], ['1 · FIX EVERY ACADEMIC, EXPOSURE AND HEALTH ITEM', base(fx({}))],
      ['2 · STEP 1 + EVERY METRIC AT THE D1 TARGET LINE', base(fx({ values: tv('d1') }))],
      ['3 · STEP 1 + EVERY METRIC AT THE POWER 4 TARGET LINE', base(fx({ values: tv('p4') }))],
      ['4 · STEP 3 + ONE WRITTEN D1 OFFER (FCS OR FBS)', base(fx({ values: tv('p4'), offers: withOffer('fcs') }))]];
    const first = sc.findIndex((x, i) => i > 0 && x[1] >= 0.5);
    $('dx-path').innerHTML = sc.map((x, i) => `<tr ${i === first ? 'style="font-weight:700"' : ''}><td>${x[0]}</td><td class="num">${pctS(x[1])}%</td><td>${x[1] >= 0.5 ? '<span class="stamp stamp-green">AT OR ABOVE 50%</span>' : '<span class="stamp stamp-red">UNDER 50%</span>'}</td></tr>`).join('');
    $('dx-verdict').textContent = above ? 'You are above the threshold. The job now is to keep every factor in place through signing day.' : first > 0 ? `The first step that crosses 50% is step ${first}. Work the table top to bottom: biggest gain first, and the weekly line carries each fix.` : 'Numbers, grades and exposure alone do not reach 50% for this profile, and the model says so plainly. A written D1 offer is what moves a player past 50%, so the job is to be seen: verified numbers, camps with D1 staff, and 40+ personal emails. Every step that raises the odds is listed above.';
  }
  // trajectory
  function renderTraj(e) {
    const p = S.p, mid = chartMetric(), m = posM(p.pos).find((x) => x.id === mid), svg = $('traj-svg');
    const W = 780, H = 250, padL = 62, padR = 96, padT = 24, padB = 32, pw = W - padL - padR, ph = H - padT - padB;
    const gws = []; for (let gw = 1; gw <= 208; gw += 4) gws.push(gw); gws.push(208);
    const at = (gw) => ({ g: 9 + Math.floor((gw - 1) / 52), w: ((gw - 1) % 52) + 1 });
    const pts = gws.map((gw) => { const { g, w } = at(gw); const r = rangeAt(m, g, w); return { gw, floor: r.floor, p25: r.p25, t: r.target, p75: r.p75, st: r.stretch, pop: popAt(m, g, w) }; });
    const nowGw = (p.grade - 9) * 52 + p.week, cur = e.inp.values[m.id], used = share(p.grade, p.week);
    const proj = (gw) => { const { g, w } = at(gw); const rem = Math.max(0, share(g, w) - used); return cur + (m.id === 'height' ? 0 : m.dir * m.sd * E_PHYS * (p.adh / 100) * rem); };
    const logged = Object.keys(S.results).map((k) => k.split('|')).filter((a) => a[0] === p.pos && a[3] === mid).map((a) => ({ gw: (+a[1] - 9) * 52 + +a[2], v: parseFloat(S.results[a.join('|')]) })).filter((x) => !Number.isNaN(x.v));
    const all = [...pts.flatMap((q) => [q.floor, q.st, q.pop]), cur, proj(208), ...logged.map((x) => x.v)]; let lo = Math.min(...all), hi = Math.max(...all); const pad = (hi - lo) * 0.1 || 1; lo -= pad; hi += pad;
    const x = (gw) => padL + ((gw - 1) / 207) * pw, inv = m.dir < 0, y = (v) => { const n = (v - lo) / (hi - lo); return inv ? padT + n * ph : padT + (1 - n) * ph; };
    const dk = S.dark, ink = dk ? '#EDE9E0' : '#111316', mute = dk ? '#949BA4' : '#525863', rule = dk ? '#2B3039' : '#CFC8B8', surf = dk ? '#14171B' : '#FAF8F3', grn = dk ? '#22C55E' : '#146C38', amb = dk ? '#F59E0B' : '#B45309', blu = dk ? '#60A5FA' : '#1D4ED8';
    const path = (arr, f) => arr.map((q, i) => `${i ? 'L' : 'M'} ${x(q.gw).toFixed(1)} ${y(f(q)).toFixed(1)}`).join(' ');
    const band = (a, b) => [...pts.map((q) => `${x(q.gw).toFixed(1)},${y(q[a]).toFixed(1)}`), ...pts.slice().reverse().map((q) => `${x(q.gw).toFixed(1)},${y(q[b]).toFixed(1)}`)].join(' ');
    let grid = ''; for (let i = 0; i <= 4; i++) { const f = i / 4, v = inv ? lo + f * (hi - lo) : hi - f * (hi - lo), yy = padT + f * ph; grid += `<line x1="${padL}" y1="${yy}" x2="${padL + pw}" y2="${yy}" stroke="${rule}"/><text x="${padL - 8}" y="${yy + 4}" text-anchor="end" fill="${mute}" font-family="JetBrains Mono,monospace" font-size="11" font-weight="600">${fmtV(m, v)}</text>`; }
    [[1, 'YR 09'], [53, 'YR 10'], [105, 'YR 11'], [157, 'YR 12'], [208, 'SIGN']].forEach(([gw, l]) => { grid += `<line x1="${x(gw)}" y1="${padT}" x2="${x(gw)}" y2="${padT + ph}" stroke="${rule}" stroke-dasharray="3 3"/><text x="${x(gw)}" y="${H - 8}" text-anchor="middle" fill="${mute}" font-family="JetBrains Mono,monospace" font-size="11" font-weight="600">${l}</text>`; });
    const projPts = gws.filter((gw) => gw >= nowGw).map((gw) => ({ gw, v: proj(gw) })); const endP = projPts[projPts.length - 1] || { gw: 208, v: cur };
    svg.innerHTML = grid + `<polygon points="${band('floor', 'st')}" fill="${ink}" fill-opacity="0.07"/><polygon points="${band('p25', 'p75')}" fill="${ink}" fill-opacity="0.10"/>` +
      `<path d="${path(pts, (q) => q.pop)}" fill="none" stroke="${mute}" stroke-width="1.2" stroke-dasharray="3 3"/><path d="${path(pts, (q) => q.t)}" fill="none" stroke="${grn}" stroke-width="1.6" stroke-dasharray="5 4"/>` +
      `<path d="${projPts.map((q, i) => `${i ? 'L' : 'M'} ${x(q.gw).toFixed(1)} ${y(q.v).toFixed(1)}`).join(' ')}" fill="none" stroke="${ink}" stroke-width="2.2"/>` +
      logged.map((q) => `<circle cx="${x(q.gw)}" cy="${y(q.v)}" r="4" fill="${blu}" stroke="${ink}"/>`).join('') +
      `<rect x="${x(nowGw) - 4}" y="${y(cur) - 4}" width="8" height="8" fill="${amb}" stroke="${ink}" stroke-width="1.5"/>` +
      `<rect x="${padL + pw + 5}" y="${y(pts[pts.length - 1].t) - 9}" width="88" height="16" fill="${surf}"/><text x="${padL + pw + 7}" y="${y(pts[pts.length - 1].t) + 3}" fill="${grn}" font-family="JetBrains Mono,monospace" font-size="11" font-weight="700">D1 MED ${fmtV(m, pts[pts.length - 1].t)}</text>` +
      `<rect x="${padL + pw + 5}" y="${y(endP.v) - 9 + (Math.abs(y(endP.v) - y(pts[pts.length - 1].t)) < 16 ? 16 : 0)}" width="88" height="16" fill="${surf}"/><text x="${padL + pw + 7}" y="${y(endP.v) + 3 + (Math.abs(y(endP.v) - y(pts[pts.length - 1].t)) < 16 ? 16 : 0)}" fill="${ink}" font-family="JetBrains Mono,monospace" font-size="11" font-weight="700">PRJ ${fmtV(m, endP.v)}</text>` +
      `<g id="ch" class="hidden"><line id="ch-l" x1="0" y1="${padT}" x2="0" y2="${padT + ph}" stroke="${amb}" stroke-width="1.5" stroke-dasharray="2 2"/><rect id="ch-b" x="0" y="${padT + 4}" width="170" height="38" fill="${ink}"/><text id="ch-1" x="0" y="${padT + 19}" fill="${surf}" font-family="JetBrains Mono,monospace" font-size="11" font-weight="700"></text><text id="ch-2" x="0" y="${padT + 34}" fill="${surf}" font-family="JetBrains Mono,monospace" font-size="11" font-weight="600"></text></g>`;
    const scrub = (cx) => { const r = svg.getBoundingClientRect(), rx = ((cx - r.left) / r.width) * W, cl = Math.max(padL, Math.min(padL + pw, rx)), gw = Math.max(1, Math.min(208, Math.round(((cl - padL) / pw) * 207) + 1)), a = at(gw), rg = rangeAt(m, a.g, a.w);
      $('ch').classList.remove('hidden'); const bx = Math.max(padL + 2, Math.min(padL + pw - 172, cl > padL + pw - 190 ? cl - 176 : cl + 6)); $('ch-l').setAttribute('x1', cl); $('ch-l').setAttribute('x2', cl); $('ch-b').setAttribute('x', bx); $('ch-1').setAttribute('x', bx + 8); $('ch-2').setAttribute('x', bx + 8);
      $('ch-1').textContent = `YR ${a.g} · WK ${a.w} · D1 25TH ${fmtV(m, rg.p25)}`; $('ch-2').textContent = `TARGET ${fmtV(m, rg.target)} · PRJ ${fmtV(m, proj(gw))}`; };
    svg.onpointermove = (ev) => scrub(ev.clientX); svg.onpointerdown = (ev) => scrub(ev.clientX); svg.onpointerleave = () => { const c = $('ch'); if (c) c.classList.add('hidden'); };
  }

  // ----- 02 ledger
  const Pd = () => D.pos[S.led.pos]; const rowsFor = () => Pd().rows.filter((r) => r[0] === S.led.grade);
  const rowAt = (pos, g, w) => D.pos[pos].rows.find((r) => r[0] === g && r[1] === w);
  const mv = (r, i, col) => r[7 + i * 7 + D.cols.indexOf(col)];
  const dv = (r, i, col) => { const x = mv(r, i, col); return D.pos[S.led.pos].metrics[i].id === 'height' ? M.fmtHt(+x) : x; };
  const PHK = (n) => (n.startsWith('In-season') ? 'In-season' : n.startsWith('Base') ? 'Base block' : n.startsWith('Build') ? 'Build block' : 'Peak block');
  const clean = (t) => String(t).replace(/\s*\((?:[A-Z]?\d+)(?:,\s*[A-Z]?\d+)*\)/g, '');   // drop the tip-number references after weekly lines
  function weekItems(pos, g, w) {
    const P = D.pos[pos], r = rowAt(pos, g, w), key = `${g}|${w}`, L = (k) => (P[k] || {})[key] || [], ph = PHK(r[3]);
    const focus = (P.phaseGuide || D.phaseGuide)[ph];
    return [
      { code: '01', title: 'LIFT, FUEL & RECOVERY', items: [`LIFT FOCUS: ${focus}`].concat(r[r.length - 3], r[r.length - 2]) },
      { code: '02', title: 'TECHNIQUE, FIT & FILM', items: [].concat(L('train'), L('fit'), r[r.length - 1]) },
      { code: '03', title: 'RECRUITING & ACADEMICS', items: (r[6] ? r[6].split(' | ').map((a) => 'MILESTONE: ' + a) : []).concat(L('recruit'), r[r.length - 4]) },
    ];
  }
  const ck = (pos, g, w, c, i) => `${pos}|${g}|${w}|${c}|${i}`;
  const weekDone = (pos, g, w) => { const cols = weekItems(pos, g, w); let n = 0, d = 0; cols.forEach((c, ci) => c.items.forEach((_, i) => { n++; if (S.checks[ck(pos, g, w, ci, i)]) d++; })); return [d, n]; };
  function renderLedger() {
    if (!D) return;
    const pos = S.led.pos, g = S.led.grade, w = S.led.week, r = rowAt(pos, g, w);
    $('hm-gr').textContent = g; $('ledger-pos').value = pos;
    $('ledger-grade').innerHTML = [9, 10, 11, 12].map((x) => `<button class="seg-opt ${x === g ? 'active' : ''}" data-act="lgrade" data-g="${x}">GR ${x}</button>`).join('');
    const [d0, n0] = weekDone(pos, g, w); $('ledger-wk-tag').textContent = d0 === n0 && n0 ? 'WEEK DONE' : d0 ? 'IN PROGRESS' : 'NOT STARTED'; $('ledger-wk-slider').value = w;
    let hm = ''; for (let k = 1; k <= 52; k++) { const [d, n] = weekDone(pos, g, k); hm += `<div class="heat-cell ${d === n && n ? 'complete' : d ? 'partial' : ''} ${k === w ? 'current' : ''}" data-act="jump" data-w="${k}" title="Week ${k}"></div>`; }
    $('heatmap-strip').innerHTML = hm;
    const dl = (s) => { const [mm, dd] = s.split('-'); return ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'][+mm - 1] + ' ' + +dd; };
    $('week-banner').innerHTML = `<div class="panel-header"><div class="panel-title">${esc(r[3].toUpperCase())} · MON ${dl(r[2])} · ${calFor(w)} PERIOD${r[4] ? ' · <span class="chip c-test">TEST WEEK</span>' : ''}${r[5] ? ' · <span class="chip c-warn">DELOAD</span>' : ''}</div><span class="mono" style="font-size:var(--text-meta);font-weight:700">${pos} · GRADE ${g}${w === NOW ? ' · THIS WEEK' : ''}</span></div>` +
      (r[6] ? `<div class="panel-body"><b>${esc(r[6].split(' | ').join(' · '))}</b></div>` : '');
    $('ledger-checklist-grid').innerHTML = weekItems(pos, g, w).map((c, ci) => `<div class="col-4"><div class="panel" style="height:100%"><div class="panel-header"><div class="panel-title">${c.title}</div></div><div>${c.items.map((t, i) => { const dn = S.checks[ck(pos, g, w, ci, i)]; return `<div class="check-row ${dn ? 'done' : ''}" data-act="chk" data-c="${ci}" data-i="${i}"><div class="check-box">${dn ? '✓' : ''}</div><div class="check-text" style="font-size:13px;font-weight:500">${esc(clean(t))}</div></div>`; }).join('')}</div></div></div>`).join('');
    const days = (D.days || {})[`${g}|${w}`] || [];
    const xl = (k) => ((Pd()[k] || {})[`${g}|${w}`] || []);
    $('ledger-extra').innerHTML = `<div class="grid-12"><div class="col-6" style="grid-column:span 6"><div class="panel" style="height:100%"><div class="panel-header"><div class="panel-title"><span class="sec-code">EXTRA</span> OPTIONAL EXTRA WORK (ONLY IF RECOVERED)</div></div><div class="look"><ul>${xl('extra').map((x) => '<li>' + esc(clean(x)) + '</li>').join('')}</ul></div></div></div><div class="col-6" style="grid-column:span 6"><div class="panel" style="height:100%"><div class="panel-header"><div class="panel-title"><span class="sec-code">LOWER</span> LOWER-WEEK VERSION (USE INSTEAD IF SICK, SORE OR TIRED)</div></div><div class="look"><ul>${xl('lower').map((x) => '<li>' + esc(clean(x)) + '</li>').join('')}</ul></div></div></div></div><div class="panel"><div class="panel-header"><div class="panel-title"><span class="sec-code">DAYS</span> DAY BY DAY THIS WEEK (EXACT DATES)</div></div><div class="look"><ul>${days.map((x) => `<li${String(x).startsWith('DATED:') ? ' style="font-weight:700"' : ''}>${esc(clean(x))}</li>`).join('')}</ul></div></div>` + statsBlock(pos, g, w);
    // scorecard
    const mt = Pd().metrics, tst = !!r[4];
    $('score-tbody').innerHTML = mt.map((m, i) => { const have = S.results[`${pos}|${g}|${w}|${m.id}`]; const x = have != null ? M.parseMetric(posM(pos)[i], have) : NaN; let st = '';
      if (!Number.isNaN(x)) { const f = +mv(r, i, 'floor'), q = +mv(r, i, 'p25'), t = +mv(r, i, 'target'), s = +mv(r, i, 'stretch'), b = (a, c) => (posM(pos)[i].dir > 0 ? a >= c : a <= c); st = b(x, s) ? '<span class="chip c-top">AHEAD</span>' : b(x, t) ? '<span class="chip c-good">AT TARGET</span>' : b(x, q) ? '<span class="chip c-good">ON TRACK</span>' : b(x, f) ? '<span class="chip c-warn">BELOW 25TH</span>' : '<span class="chip c-bad">BELOW FLOOR</span>'; }
      return `<tr><td><strong>${esc(m.label.toUpperCase())}</strong> <span class="mono" style="color:var(--ink-muted)">${esc(m.unit)}</span></td><td class="num">${tst ? `<input class="text-input" style="width:90px;text-align:right" data-res="${pos}|${g}|${w}|${m.id}" value="${esc(have == null ? '' : have)}" inputmode="decimal" aria-label="${esc(m.label)} result" />` : (have != null ? esc(have) : '–')}</td><td class="num">${dv(r, i, 'peer')}</td><td class="num">${dv(r, i, 'floor')}</td><td class="num">${dv(r, i, 'p25')}</td><td class="num"><b>${dv(r, i, 'target')}</b></td><td class="num">${dv(r, i, 'stretch')}</td><td class="num">${dv(r, i, 'p4')}</td><td>${st}</td></tr>`; }).join('');
    renderTop2();
  }
  const renderTop2 = () => {};
  // stats (game weeks)
  function stLoad() { try { return JSON.parse(ls.get('rm_stats') || '{}'); } catch (e) { return {}; } }
  function statsBlock(pos, g, w) {
    const PD = D.pos[pos], lines = (PD.stat || {})[`${g}|${w}`] || [], SD = PD.statDefs, gi = SD.games.indexOf(w);
    let h = `<div class="panel"><div class="panel-header"><div class="panel-title"><span class="sec-code">STATS</span> GAME STATS &amp; SEASON PACE THIS WEEK</div></div><div class="look"><ul>${lines.map((x) => '<li>' + esc(clean(x)) + '</li>').join('')}</ul></div>`;
    if (gi >= 0) { const St = stLoad(), key = (ww, id) => `${pos}|${g}|${ww}|${id}`;
      h += '<div style="overflow-x:auto"><table class="data-table"><thead><tr><th>STAT</th><th class="num">THIS GAME</th><th class="num">SEASON</th><th class="num">PACE</th><th>STATUS</th></tr></thead><tbody>';
      SD.defs.forEach((d) => { const lv = d.lv[g]; let n = 0, sum = 0; for (let k = 0; k <= gi; k++) { const v = parseFloat(St[key(SD.games[k], d.id)]); if (!Number.isNaN(v)) { n++; sum += v; } }
        const cur = St[key(w, d.id)] || '', val = d.kind === 'sum' ? sum : (n ? sum / n : 0), mult = d.kind === 'sum' ? n : 1; let st = '';
        if (n) { const [fl, t, s] = [lv[0] * mult, lv[1] * mult, lv[2] * mult], ok = (a, b) => (d.dir > 0 ? a >= b : a <= b); st = ok(val, s) ? '<span class="chip c-top">AHEAD</span>' : ok(val, t) ? '<span class="chip c-good">ON PACE</span>' : ok(val, fl) ? '<span class="chip c-warn">BEHIND</span>' : '<span class="chip c-bad">BELOW FLOOR</span>'; }
        const f = (v) => (+v.toFixed(d.dec === 0 ? 0 : d.dec)).toString();
        h += `<tr><td>${esc(d.label)} <span class="mono" style="color:var(--ink-muted)">${esc(d.unit)}</span></td><td class="num"><input class="text-input" style="width:80px;text-align:right" data-stat="${key(w, d.id)}" value="${esc(cur)}" inputmode="decimal" aria-label="${esc(d.label)} this game" /></td><td class="num">${n ? f(val) : '–'}</td><td class="num">${n ? f(lv[1] * mult) : '–'}</td><td>${st}</td></tr>`; });
      h += '</tbody></table></div><div class="look"><span class="note">Targets are planning assumptions, not recruiting rules.</span></div>'; }
    return h + '</div>';
  }

  // ----- 03 manual
  function renderManual() {
    renderCore(); renderOutreach(); renderGuide();
  }
  function renderCore() {
    $('core-tbody').innerHTML = CORE.map(([k, label, req, ems]) => `<tr><td><strong>${label}</strong> ${ems ? `<span class="mono" style="font-size:var(--text-meta);color:var(--ink-muted)">[${ems}]</span>` : ''}</td><td class="num">${req.toFixed(1)}</td><td class="num" style="font-weight:700">${S.ncaa[k].toFixed(1)}</td><td class="num"><button class="btn btn-sm" data-act="core" data-k="${k}" data-d="-0.5" aria-label="Decrease ${label}">−</button> <button class="btn btn-sm" data-act="core" data-k="${k}" data-d="0.5" aria-label="Increase ${label}">+</button></td></tr>`).join('');
    const c = coreCounts(), g = S.p.grade, need = REQ_AT_START[g], ok = coresOnPace(g), box = $('ncaa-audit-result');
    const col = ok ? 'var(--sig-green)' : 'var(--sig-red)'; box.style.borderColor = col; box.style.background = ok ? 'var(--sig-green-bg)' : 'var(--sig-red-bg)';
    $('ncaa-badge').style.color = col; $('ncaa-badge').textContent = ok ? `✓ ON PACE FOR GRADE ${g}` : `✗ BEHIND FOR GRADE ${g}`;
    $('ncaa-counts').textContent = `${c.total.toFixed(1)} / 16 CORE · ${c.ems.toFixed(1)} E/M/S (NEED 7 OF THE FIRST 10)`;
    $('ncaa-detail').textContent = ok ? `${Math.max(0, 16 - c.total).toFixed(1)} CORE CREDITS REMAINING · 10/7 DEADLINE: BEFORE THE 7TH SEMESTER STARTS` : `PLAN RULE: ${need} CORES BEFORE GRADE ${g} STARTS (${c.total.toFixed(1)} DONE) · TALK TO THE COUNSELOR ABOUT CREDIT RECOVERY NOW`;
  }
  function renderOutreach() {
    const p = S.p, v = valuesOf(p), cls = 2026 + (13 - p.grade), ht = v.height != null ? M.fmtHt(v.height).replace('"', '') + '"' : '', wt = v.weight != null ? Math.round(v.weight) + ' lb' : '', f = v.forty != null ? v.forty.toFixed(2) + ' laser' : '';
    const school = $('out-school').value || '[School]', coach = $('out-coach').value || '[Last name]', hudl = $('out-hudl').value || '[Hudl link]';
    let bio = `${p.pos} | Class of ${cls} | ${tierOf(p).k} | ${ht} ${wt}${f ? ' | ' + f : ''} | ${p.gpa.toFixed(2)} GPA | ${hudl}`.replace(/\s+/g, ' ').trim();
    if (bio.length > 160) bio = bio.slice(0, 157) + '…'; $('x-bio-box').textContent = bio; $('x-len-tag').textContent = `${bio.length} / 160 CHARS`; $('x-len-tag').style.color = bio.length > 160 ? 'var(--sig-red)' : 'var(--ink-primary)';
    $('email-box').textContent = `Subject: ${p.name}, ${p.pos}, Class of ${cls}\n\nCoach ${coach},\n\nMy name is ${p.name}, a ${p.pos} in the class of ${cls}. I am ${ht}, ${wt}${f ? ', ' + f : ''}, with a ${p.gpa.toFixed(2)} core GPA. I start on varsity against ${tierOf(p).k} competition: ${$('out-stats').value.trim() || '[your real varsity stats: ' + (PSTAT[p.pos] ? PSTAT[p.pos].map((x) => x[0].toLowerCase()).join(', ') : 'key stats') + ']'}. I am interested in ${school} because [one specific reason]. My film is here: ${hudl}.\n\nI will be at [camp or game date]. Could you tell me what you need to see from me to be evaluated?\n\nThank you for your time.\n${p.name}\n[Phone] · [Coach name and phone]`;
  }
  function renderGuide() { const g = GUIDES.find((x) => x.id === S.guide) || GUIDES[0]; $('guide-sel').value = g.id; $('guide-view').innerHTML = md(g.md); }
  // markdown renderer (headings, lists, tables, code, quotes, bold, italics, inline code)
  function md(src) {
    const inl = (t) => esc(t).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/(^|[^*])\*([^*\n]+)\*/g, '$1<i>$2</i>').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');
    const L = src.split('\n'); let h = '', i = 0;
    while (i < L.length) {
      const l = L[i];
      if (/^```/.test(l)) { let b = ''; i++; while (i < L.length && !/^```/.test(L[i])) b += esc(L[i++]) + '\n'; i++; h += `<pre><code>${b}</code></pre>`; continue; }
      let m = l.match(/^(#{1,4}) (.*)$/); if (m) { h += `<h${Math.min(3, m[1].length)}>${inl(m[2])}</h${Math.min(3, m[1].length)}>`; i++; continue; }
      if (/^---+\s*$/.test(l)) { h += '<hr>'; i++; continue; }
      if (/^\|/.test(l) && /^\|[\s:|-]+\|?\s*$/.test(L[i + 1] || '')) { const cells = (s) => s.replace(/^\||\|\s*$/g, '').split('|').map((c) => c.trim()); const hd = cells(l); i += 2; let rows = ''; while (i < L.length && /^\|/.test(L[i])) { rows += '<tr>' + cells(L[i]).map((c) => `<td>${inl(c)}</td>`).join('') + '</tr>'; i++; } h += `<table><thead><tr>${hd.map((c) => `<th>${inl(c)}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table>`; continue; }
      if (/^>/.test(l)) { let b = ''; while (i < L.length && /^>/.test(L[i])) b += L[i++].replace(/^>\s?/, '') + ' '; h += `<blockquote>${inl(b)}</blockquote>`; continue; }
      if (/^\s*([-*]|\d+\.) /.test(l)) { const ord = /^\s*\d+\./.test(l); let b = ''; while (i < L.length && /^\s*([-*]|\d+\.) /.test(L[i])) { b += `<li>${inl(L[i].replace(/^\s*([-*]|\d+\.) /, ''))}</li>`; i++; } h += ord ? `<ol>${b}</ol>` : `<ul>${b}</ul>`; continue; }
      if (!l.trim()) { i++; continue; }
      let b = l; i++; while (i < L.length && L[i].trim() && !/^(#|```|\||>|\s*([-*]|\d+\.) |---)/.test(L[i])) b += ' ' + L[i++]; h += `<p>${inl(b)}</p>`;
    }
    return h;
  }

  // ----- 04 roster
  function seedRoster() {
    const mk = (name, pos, grade, week, how, gpa, adh, fac) => { const p = Object.assign(newProspect(), { name, pos, grade, week, gpa, adh, vals: {}, fac: Object.assign({ honors: 0, verified: 1, camps: 1, outreach: 1, injury: 0 }, fac || {}), school: '', coach: '', hudl: '' });
      p.vals[pos] = {}; posM(pos).forEach((m) => { const r = rangeAt(m, grade, week); p.vals[pos][m.id] = how === 'avg' ? popAt(m, grade, week) : how === 'p25' ? r.p25 : r.target; }); return p; };
    return [mk('SAMPLE 01', 'WR', 11, 36, 'p25', 3.3, 85), mk('SAMPLE 02', 'DL', 12, 36, 'target', 2.9, 90), mk('SAMPLE 03', 'OL', 11, 36, 'avg', 3.7, 92), mk('SAMPLE 04', 'DB', 10, 36, 'p25', 3.1, 80), mk('SAMPLE 05', 'LB', 12, 36, 'avg', 2.2, 70), mk('SAMPLE 06', 'QB', 9, 36, 'avg', 3.6, 75)];
  }
  function rosterRow(p) { const e = evalP(Object.assign({}, p, { coresPace: true })), b = bottleneck(Object.assign({}, p)); const v = e.inp.values, ht = v.height != null ? M.fmtHt(v.height) : '–', wt = v.weight != null ? Math.round(v.weight) : '–'; return { p, e, b, ht, wt, f40: v.forty != null ? v.forty.toFixed(2) : '–' }; }
  function renderRoster() {
    if (!S.roster) { S.roster = seedRoster(); save(); }
    const q = ($('roster-search').value || '').toLowerCase(), k = S.rsort.k, d = S.rsort.d;
    const rows = S.roster.map((p, i) => Object.assign(rosterRow(p), { i })).filter((r) => !q || (r.p.name + r.p.pos).toLowerCase().includes(q));
    const val = (r) => ({ name: r.p.name, pos: r.p.pos, grade: r.p.grade, gpa: r.p.gpa, adh: r.p.adh, tier: r.p.comp == null ? 1 : r.p.comp, prod: prodOf(r.p), p4: r.e.t.p4, g5: r.e.t.g5, fcs: r.e.t.fcs, d1: r.e.t.d1 }[k]);
    rows.sort((a, b) => { const x = val(a), y = val(b); return (typeof x === 'string' ? x.localeCompare(y) : x - y) * d; });
    $('roster-tbody').innerHTML = rows.map((r) => `<tr><td><strong>${esc(r.p.name.toUpperCase())}</strong></td><td>${r.p.pos}</td><td class="num">${r.p.grade}</td><td class="num">${r.ht} / ${r.wt}</td><td class="num">${r.f40}</td><td class="num" style="color:${r.p.gpa < 2.3 ? 'var(--sig-red)' : 'inherit'}">${r.p.gpa.toFixed(2)}</td><td class="num">${r.p.adh}%</td><td class="mono" style="font-size:var(--text-meta)">${tierOf(r.p).k}</td><td class="num">${PROD_POS.includes(r.p.pos) ? prodOf(r.p) : '–'}</td><td class="num">${pctS(r.e.t.p4)}%</td><td class="num">${pctS(r.e.t.g5)}%</td><td class="num">${pctS(r.e.t.fcs)}%</td><td class="num" style="font-weight:700">${pctS(r.e.t.d1)}%</td><td class="mono" style="font-size:var(--text-meta);color:${r.b.clear ? 'var(--sig-green)' : 'var(--sig-red)'}">${esc(r.b.code)}</td><td><button class="btn btn-sm" data-act="loadr" data-i="${r.i}">LOAD</button> <button class="btn btn-sm" data-act="delr" data-i="${r.i}" aria-label="Remove">×</button></td></tr>`).join('') || '<tr><td colspan="15" class="mono">NO ROWS</td></tr>';
  }

  // ----- csv modal
  let csvMode = 'position';
  const ROSTER_COLS = ['name', 'pos', 'grade', 'week', 'gpa', 'adh', 'timing', 'film', 'honors', 'verified', 'camps', 'outreach', 'injury', 'prod', 'compTier'];
  function openCsv(mode) {
    csvMode = mode; $('csv-modal').classList.remove('hidden'); $('csv-status').classList.add('hidden'); const ta = $('csv-textarea');
    if (mode === 'roster') {
      const mids = ['height', 'weight', 'forty', 'vertical', 'agility', 'bench', 'throwvel']; $('csv-title').textContent = 'ROSTER CSV'; $('csv-hint').textContent = 'COLUMNS: ' + ROSTER_COLS.concat(mids).join(',') + ' · HEIGHT IN INCHES · OPTIONAL benchmax (LB) CONVERTS TO 225 REPS · PASTE ROWS AND APPLY (REPLACES THE ROSTER)'; $('csv-apply').classList.remove('hidden'); $('csv-add').classList.remove('hidden'); $('csv-drop').classList.remove('hidden'); $('csv-add').classList.remove('hidden');
      ta.value = [ROSTER_COLS.concat(mids).join(',')].concat(S.roster.map((p) => ROSTER_COLS.map((c) => ({ honors: p.fac.honors, verified: p.fac.verified, camps: p.fac.camps, outreach: p.fac.outreach, injury: p.fac.injury, film: p.film ? 1 : 0, prod: prodOf(p), compTier: p.comp == null ? 1 : p.comp }[c] ?? p[c])).concat(mids.map((id) => (p.vals[p.pos] && p.vals[p.pos][id] != null ? p.vals[p.pos][id] : ''))).map((x) => `"${String(x).replace(/"/g, '""')}"`).join(','))).join('\n');
    } else {
      const pos = S.led.pos, g = S.led.grade; $('csv-title').textContent = `${pos} PLAN · GRADE ${g}`; $('csv-hint').textContent = 'WEEKLY PLAN EXPORT (READ-ONLY): COPY INTO A SPREADSHEET'; $('csv-apply').classList.add('hidden'); $('csv-add').classList.add('hidden'); $('csv-drop').classList.add('hidden');
      const q = (x) => `"${String(x).replace(/"/g, '""')}"`; ta.value = ['week,week_of,phase,test,deload,action,done_items,total_items'].concat(rowsForPos(pos, g).map((r) => { const [d, n] = weekDone(pos, g, r[1]); return [r[1], r[2], r[3], r[4] ? 'TEST' : '', r[5] ? 'deload' : '', r[6], d, n].map(q).join(','); })).join('\n');
    }
  }
  const rowsForPos = (pos, g) => D.pos[pos].rows.filter((r) => r[0] === g);
  function parseCsv(t) { const rows = []; let cur = [], f = '', q = false; for (let i = 0; i < t.length; i++) { const c = t[i]; if (q) { if (c === '"') { if (t[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; } else if (c === '"') q = true; else if (c === ',') { cur.push(f); f = ''; } else if (c === '\n' || c === '\r') { if (c === '\r' && t[i + 1] === '\n') i++; cur.push(f); rows.push(cur); cur = []; f = ''; } else f += c; } if (f !== '' || cur.length) { cur.push(f); rows.push(cur); } return rows.filter((r) => r.some((x) => x !== '')); }
  function csvCheck(text) {   // parse and validate roster CSV text; returns {players} or {error}
    const rows = parseCsv(String(text).replace(/^﻿/, '')), hd = (rows.shift() || []).map((x) => String(x).trim().toLowerCase()), ix = (c) => hd.indexOf(c), out = [];
    if (ix('name') < 0 || ix('pos') < 0) return { error: 'HEADER ROW MUST INCLUDE name AND pos (FIRST LINE OF THE FILE)' };
    if (!rows.length) return { error: 'NO PLAYER ROWS FOUND UNDER THE HEADER' };
    for (let n = 0; n < rows.length; n++) { const r = rows[n], pos = String(r[ix('pos')] || '').trim().toUpperCase(); if (!POS_LIST.includes(pos)) return { error: `ROW ${n + 2}: UNKNOWN POSITION "${pos}" (USE ${POS_LIST.join(', ')})` };
      const g = (c, d) => (ix(c) >= 0 && String(r[ix(c)] || '').trim() !== '' ? String(r[ix(c)]).trim() : d), num = (c, d, lo, hi) => { const v = parseFloat(g(c, d)); return Number.isNaN(v) ? d : Math.max(lo, Math.min(hi, v)); };
      const p = Object.assign(newProspect(), { name: String(g('name', 'PLAYER')), pos, grade: Math.round(num('grade', 11, 9, 12)), week: [20, 36, 47].includes(+g('week', 36)) ? +g('week', 36) : 36, gpa: num('gpa', 3, 0, 4.5), adh: num('adh', 70, 0, 100), timing: g('timing', 'laser') === 'hand' ? 'hand' : 'laser', film: String(g('film', '1')) !== '0', vals: {}, fac: { honors: Math.round(num('honors', 0, 0, 2)), verified: Math.round(num('verified', 1, 0, 1)), camps: Math.round(num('camps', 0, 0, 2)), outreach: Math.round(num('outreach', 1, 0, 2)), injury: Math.round(num('injury', 0, 0, 1)) }, prod: Math.round(num('prod', 50, 0, 100)), comp: ((v) => { const x = String(v).toUpperCase().replace(/\s|–|—/g, ''); const i = TIERS.findIndex((t) => t.k.replace(/\s|–/g, '') === x || x === String(TIERS.indexOf(t))); return i >= 0 ? i : /^(7|NAT)/.test(x) ? 3 : /^(5|6)/.test(x) ? 2 : /^(1|2)A/.test(x) ? 0 : 1; })(g('comptier', '1')) });
      p.vals[pos] = {}; posM(pos).forEach((m) => { let raw = g(m.id, ''); if (raw === '' && m.id === 'bench') { const bm = benchEst(parseFloat(g('benchmax', ''))); if (bm) raw = String(bm.reps); } if (raw === '') return; const v = m.id === 'height' && /['"′″-]/.test(raw) ? M.parseHt(raw) : parseFloat(raw); if (v != null && !Number.isNaN(v)) p.vals[pos][m.id] = v; }); out.push(p); }
    return { players: out };
  }
  function csvStatus(msg, ok) { const el = $('csv-status'); el.textContent = msg; el.classList.remove('hidden'); el.style.borderColor = ok ? 'var(--sig-green)' : 'var(--sig-red)'; el.style.background = ok ? 'var(--sig-green-bg)' : 'var(--sig-red-bg)'; el.style.color = ok ? 'var(--sig-green)' : 'var(--sig-red)'; }
  function applyCsv(add) {
    const r = csvCheck($('csv-textarea').value); if (r.error) return csvStatus(r.error, false);
    S.roster = add ? (S.roster || []).concat(r.players) : r.players; save(); renderRoster(); $('csv-modal').classList.add('hidden');
  }
  function loadCsvFile(file) {   // from a drop or the file picker: read it, open the import window, validate, wait for the user to confirm
    if (!file) return;
    if (file.size > 2e6) { openCsv('roster'); return csvStatus('FILE IS OVER 2 MB, NOT A ROSTER CSV', false); }
    const fr = new FileReader();
    fr.onload = () => { openCsv('roster'); $('csv-textarea').value = String(fr.result); const r = csvCheck(fr.result);
      if (r.error) csvStatus(`${file.name.toUpperCase()}: ${r.error}`, false); else csvStatus(`${file.name.toUpperCase()}: ${r.players.length} PLAYER${r.players.length === 1 ? '' : 'S'} READY · CHOOSE REPLACE ROSTER OR ADD TO ROSTER`, true); };
    fr.onerror = () => { openCsv('roster'); csvStatus('COULD NOT READ THAT FILE', false); }; fr.readAsText(file);
  }
  let dragN = 0;
  function wireDrop() {
    const ov = $('drop-overlay'), hasFiles = (e) => e.dataTransfer && Array.from(e.dataTransfer.types || []).includes('Files');
    window.addEventListener('dragenter', (e) => { if (!hasFiles(e)) return; e.preventDefault(); dragN++; ov.classList.remove('hidden'); });
    window.addEventListener('dragover', (e) => { if (hasFiles(e)) e.preventDefault(); });
    window.addEventListener('dragleave', (e) => { if (!hasFiles(e)) return; dragN = Math.max(0, dragN - 1); if (!dragN) ov.classList.add('hidden'); });
    window.addEventListener('drop', (e) => { if (!hasFiles(e)) return; e.preventDefault(); dragN = 0; ov.classList.add('hidden'); loadCsvFile(e.dataTransfer.files[0]); });
    $('csv-file').addEventListener('change', () => { loadCsvFile($('csv-file').files[0]); $('csv-file').value = ''; });
  }

  // ----- command palette
  let cmdItems = [], cmdSel = 0;
  function buildCmds() {
    const c = [['TAB', '01 ESTIMATOR', () => tab('simulator')], ['TAB', '02 WEEKLY LEDGER', () => tab('ledger')], ['TAB', '03 MANUAL + GUIDES', () => tab('manual')], ['TAB', '04 ROSTER', () => tab('roster')], ['ACTION', 'TOGGLE NIGHT FILM', theme], ['ACTION', 'EXPORT PLAN CSV', () => openCsv('position')], ['ACTION', 'ROSTER CSV', () => openCsv('roster')], ['ACTION', 'JUMP TO THIS WEEK', () => { S.led.week = NOW; tab('ledger'); }], ['ACTION', 'RESET ALL', reset]];
    POS_LIST.forEach((k) => c.push(['POSITION', k + ' · ' + M.POSITIONS[k].name.toUpperCase(), () => setPos(k)]));
    if (GUIDES) GUIDES.forEach((g) => c.push(['GUIDE', g.title.toUpperCase().slice(0, 70), () => { S.guide = g.id; tab('manual'); renderGuide(); $('guide-view').scrollIntoView(); }]));
    return c;
  }
  function renderCmd() { const q = $('cmd-input').value.toLowerCase(); cmdItems = buildCmds().filter((x) => !q || (x[0] + ' ' + x[1]).toLowerCase().includes(q)).slice(0, 14); cmdSel = Math.min(cmdSel, Math.max(0, cmdItems.length - 1)); $('cmd-list').innerHTML = cmdItems.map((x, i) => `<div class="cmd-item ${i === cmdSel ? 'selected' : ''}" data-act="cmdrun" data-i="${i}"><span>${esc(x[1])}</span><span class="cmd-cat mono">${x[0]}</span></div>`).join(''); }
  function openCmd() { $('cmd-modal').classList.remove('hidden'); $('cmd-input').value = ''; cmdSel = 0; renderCmd(); $('cmd-input').focus(); }
  const closeCmd = () => $('cmd-modal').classList.add('hidden');

  // ----- actions
  function tab(t) {
    S.tab = t; ['simulator', 'ledger', 'manual', 'roster', 'print'].forEach((k) => { $('view-' + k).classList.toggle('hidden', k !== t); $('tab-' + k).classList.toggle('active', k === t); $('tab-' + k).setAttribute('aria-selected', String(k === t)); });
    save(); try { if (location.hash !== '#' + t) history.replaceState(null, '', '#' + t); } catch (e) { /* sandbox */ }
    renderAll(); window.scrollTo(0, 0);
  }
  function theme() { S.dark = !S.dark; document.documentElement.classList.toggle('dark', S.dark); $('theme-label').textContent = S.dark ? 'DAY FILM' : 'NIGHT FILM'; save(); renderAll(); }
  function reset() { S = DEFAULT(); save(); document.documentElement.classList.remove('dark'); init2(); }
  function setPos(k) { S.p.pos = k; S.led.pos = k; if (D) $('ledger-pos').value = k; save(); buildPosStrip(); buildSliders(); syncInputs(); renderAll(); }
  function renderAll() { if (!D) return; renderEstimator(); renderLedger(); if (S.tab === 'manual') { renderManual(); } if (S.tab === 'roster') renderRoster(); if (S.tab === 'print') renderPrint(); }
  function archetype(a) { const p = S.p; p.vals[p.pos] = {}; posM(p.pos).forEach((m) => { const r = rangeAt(m, p.grade, p.week); p.vals[p.pos][m.id] = a === 'avg' ? popAt(m, p.grade, p.week) : a === 'p25' ? r.p25 : r.target; }); delete p.wing[p.pos]; save(); buildSliders(); syncInputs(); renderAll(); }
  function copyEl(id) { const t = $(id).textContent; try { navigator.clipboard.writeText(t); } catch (e) { /* refused */ } const b = document.querySelector(`[data-el="${id}"]`); if (b) { const o = b.textContent; b.textContent = 'COPIED'; setTimeout(() => { b.textContent = o; }, 1200); } }
  function loadLogged() {
    const p = S.p, here = (p.grade - 9) * 52 + p.week, best = {};
    Object.keys(S.results).forEach((k) => { const [pos, g, w, id] = k.split('|'); if (pos !== p.pos) return; const gw = (+g - 9) * 52 + +w; if (gw <= here && (!best[id] || gw > best[id].gw)) best[id] = { gw, v: parseFloat(S.results[k]) }; });
    p.vals[p.pos] = p.vals[p.pos] || {}; Object.keys(best).forEach((id) => { if (!Number.isNaN(best[id].v)) p.vals[p.pos][id] = best[id].v; }); save(); buildSliders(); renderAll(); tab('simulator');
  }

  document.addEventListener('click', (ev) => {
    const t = ev.target.closest('[data-act]'); if (!t) return; const a = t.dataset.act;
    if (a === 'backdrop') { if (ev.target === t) { closeCmd(); $('csv-modal').classList.add('hidden'); } return; }
    if (a === 'tab') tab(t.dataset.tab); else if (a === 'cmd') openCmd(); else if (a === 'theme') theme(); else if (a === 'reset') reset(); else if (a === 'csv') openCsv(t.dataset.mode);
    else if (a === 'closecmd') closeCmd(); else if (a === 'closecsv') $('csv-modal').classList.add('hidden'); else if (a === 'csvcopy') { try { navigator.clipboard.writeText($('csv-textarea').value); t.textContent = 'COPIED'; setTimeout(() => { t.textContent = 'COPY TO CLIPBOARD'; }, 1200); } catch (e) { /* refused */ } } else if (a === 'csvapply') applyCsv(false); else if (a === 'csvadd') applyCsv(true); else if (a === 'csvpick') $('csv-file').click();
    else if (a === 'pos') setPos(t.dataset.pos); else if (a === 'arch') archetype(t.dataset.a);
    else if (a === 'timing') { S.p.timing = t.dataset.t; save(); syncInputs(); renderEstimator(); } else if (a === 'film') { S.p.film = t.dataset.v === '1'; save(); syncInputs(); renderEstimator(); }
    else if (a === 'snap') { const e = evalP(S.p); S.baseline = { name: S.p.name, d1: e.t.d1, p4: e.t.p4, gpa: S.p.gpa, prod: prodOf(S.p), forty: e.inp.values.forty != null ? e.inp.values.forty : null, wt: e.inp.values.weight != null ? e.inp.values.weight : null }; save(); renderEstimator(); } else if (a === 'clearsnap') { S.baseline = null; save(); renderEstimator(); }
    else if (a === 'addroster') { if (!S.roster) S.roster = seedRoster(); S.roster.push(clone(S.p)); save(); tab('roster'); } else if (a === 'cm') { S.chartMetric = t.dataset.m; save(); renderEstimator(); }
    else if (a === 'lgrade') { S.led.grade = +t.dataset.g; save(); renderLedger(); } else if (a === 'jump') { S.led.week = +t.dataset.w; save(); renderLedger(); renderTelemetry(evalP(S.p)); }
    else if (a === 'step') { S.led.week = Math.max(1, Math.min(52, S.led.week + +t.dataset.d)); save(); renderLedger(); } else if (a === 'thisweek') { S.led.week = NOW; save(); renderLedger(); }
    else if (a === 'chk') { const k = ck(S.led.pos, S.led.grade, S.led.week, t.dataset.c, t.dataset.i); if (S.checks[k]) delete S.checks[k]; else S.checks[k] = 1; save(); renderLedger(); }
    else if (a === 'complete') { weekItems(S.led.pos, S.led.grade, S.led.week).forEach((c, ci) => c.items.forEach((_, i) => { S.checks[ck(S.led.pos, S.led.grade, S.led.week, ci, i)] = 1; })); save(); renderLedger(); }
    else if (a === 'loadlogged') loadLogged(); else if (a === 'core') { S.ncaa[t.dataset.k] = Math.max(0, S.ncaa[t.dataset.k] + +t.dataset.d); save(); renderAll(); }
    else if (a === 'copy') copyEl(t.dataset.el); else if (a === 'prs') { PR().sheet = t.dataset.v; save(); renderPrint(); } else if (a === 'prc') { PR().scope = t.dataset.v; save(); renderPrint(); } else if (a === 'print') printNow(); else if (a === 'tier') { S.p.comp = +t.dataset.t; save(); syncInputs(); renderEstimator(); if (S.tab === 'manual') renderOutreach(); } else if (a === 'maxuse') { const r = benchEst(parseFloat($('mx-in').value)); if (r) { (S.p.vals[S.p.pos] = S.p.vals[S.p.pos] || {}).bench = r.reps; save(); buildSliders(); syncInputs(); renderAll(); } } else if (a === 'prcopy') { try { navigator.clipboard.writeText($('print-sheet').innerText); t.textContent = 'COPIED'; setTimeout(() => { t.textContent = 'COPY AS TEXT'; }, 1200); } catch (e2) { /* refused */ } } 
    else if (a === 'campgo') campGo(); else if (a === 'sort') { S.rsort = { k: t.dataset.k, d: S.rsort.k === t.dataset.k ? -S.rsort.d : -1 }; save(); renderRoster(); }
    else if (a === 'loadr') { S.p = Object.assign(newProspect(), clone(S.roster[+t.dataset.i])); save(); init2(); tab('simulator'); } else if (a === 'delr') { S.roster.splice(+t.dataset.i, 1); save(); renderRoster(); }
    else if (a === 'cmdrun') { const it = cmdItems[+t.dataset.i]; closeCmd(); if (it) it[2](); }
  });
  document.addEventListener('change', (ev) => {
    const el = ev.target;
    if (el.dataset && el.dataset.stat) { const St = stLoad(); if (el.value.trim() === '') delete St[el.dataset.stat]; else St[el.dataset.stat] = el.value.trim(); ls.set('rm_stats', JSON.stringify(St)); renderLedger(); }
    else if (el.dataset && el.dataset.res) { if (el.value.trim() === '') delete S.results[el.dataset.res]; else S.results[el.dataset.res] = el.value.trim(); save(); renderLedger(); renderEstimator(); }
  });
  function campGo() {
    const g = S.p.grade, r = CC.evaluate({ type: $('cc_type').value, tier: $('cc_tier').value, invite: $('cc_invite').value, staff: $('cc_staff').value, cost: $('cc_cost').value, ready: $('cc_ready').checked, grade: g, coaches: $('cs_coaches').checked, ratio: $('cs_ratio').checked, feedback: $('cs_feedback').checked, fixes: $('cs_fixes').checked, promises: $('cs_promises').checked });
    const cls = r.verdict === 'GO' ? 'c-good' : r.verdict === 'MAYBE' ? 'c-warn' : 'c-bad';
    $('cc_out').innerHTML = `<div><span class="chip ${cls}">${r.verdict}</span> <b class="mono">SCORE ${r.score}</b> <span class="note">(${esc(r.thresholds || '7+ go, 4-6 maybe, under 4 skip')}; grade ${g})</span></div><div class="look"><b>Why</b><ul>${r.reasons.map((x) => '<li>' + esc(x) + '</li>').join('')}</ul></div><div class="look"><b>Ask before paying</b><ul>${r.ask.map((x) => '<li>' + esc(x) + '</li>').join('')}</ul></div>` + (r.instead.length ? `<div class="look"><b>Spend on this instead</b><ul>${r.instead.map((x) => '<li>' + esc(x) + '</li>').join('')}</ul></div>` : '');
  }

  // ----- printable coach sheets: weekly group/player sheet, quarterly report, school-fit page
  const PR = () => (S.pr || (S.pr = { sheet: 'week', scope: 'group', who: 'active', pos: S.p.pos, grade: S.p.grade, week: S.led.week, team: '', coach: '' }));
  const MON = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  const dlab = (s) => { const [mm, dd] = s.split('-'); return MON[+mm - 1] + ' ' + +dd; };
  const line = (n, h) => Array.from({ length: n }, () => `<div class="fill" style="height:${h || 20}px"></div>`).join('');
  const box = '<span class="cbx"></span>';
  function prPlayers() {
    const c = PR(), roster = S.roster || [];
    const mk = (p) => Object.assign({ p }, { e: evalP(p === S.p ? p : Object.assign({}, p, { coresPace: true })) });
    if (c.scope === 'group') return roster.filter((p) => p.pos === c.pos).map(mk);
    if (c.who === 'active') return [mk(S.p)];
    const p = roster[+c.who]; return p ? [mk(p)] : [mk(S.p)];
  }
  function sheetHead(title, sub, c, r) {
    return `<div class="sh-top"><div><h1>${esc(title)}</h1><div class="sh-sub">${esc(sub)}</div></div><div class="sh-meta"><div>TEAM / SCHOOL <span class="fill-in">${esc(c.team)}</span></div><div>COACH <span class="fill-in">${esc(c.coach)}</span></div></div></div>`;
  }
  const sheetFoot = '<div class="sh-foot">Planning estimates from the playbook model, not a promise of a scholarship or a roster spot. Coach: write by hand, then give this page to the player and a parent.</div>';
  function metricRows(pos, r, p, withNow) {
    const mt = D.pos[pos].metrics, vs = p && p.vals && p.vals[pos] || {};
    return mt.map((m, i) => {
      if (m.id === 'height') return '';
      const f = (col) => { const x = mv(r, i, col); return x; };
      const now = withNow && vs[m.id] != null ? fmtV(posM(pos).find((q) => q.id === m.id) || m, vs[m.id]) : '';
      return `<tr><td><b>${esc(m.label)}</b> <span class="mu">${esc(m.unit)}</span></td><td class="w">${esc(now)}</td><td class="w"></td><td class="n">${esc(f('floor'))}</td><td class="n">${esc(f('p25'))}</td><td class="n"><b>${esc(f('target'))}</b></td><td>${box} AHEAD ${box} ON TRACK ${box} BEHIND</td></tr>`;
    }).join('');
  }
  const metricHead = '<thead><tr><th>METRIC</th><th>LAST</th><th>RESULT</th><th>D1 FLOOR</th><th>D1 25TH</th><th>D1 TARGET</th><th>STATUS</th></tr></thead>';
  function planBlock(pos, g, w) {
    const cols = weekItems(pos, g, w);
    const short = (t) => { const x = clean(t).replace(/^[A-Z ]+: /, (m) => m); if (x.length <= 105) return x; const cut = x.slice(0, 105), sp = cut.lastIndexOf(' '); return cut.slice(0, sp > 60 ? sp : 105) + '…'; };
    return `<div class="sh-h">THIS WEEK'S PLAN (SHORT FORM · FULL DETAIL ON THE WEEKLY LEDGER TAB)</div><div class="sh-cols">${cols.map((c) => `<div><div class="sh-ch">${esc(c.title)}</div>${c.items.slice(0, 6).map((t) => `<div class="sh-it">${box}<span>${esc(short(t))}</span></div>`).join('')}</div>`).join('')}</div>`;
  }
  function weekGroupSheet(c) {
    const r = rowAt(c.pos, c.grade, c.week), pl = prPlayers(), n = Math.max(10, pl.length + 2);
    const rows = Array.from({ length: n }, (_, i) => { const x = pl[i]; return `<tr><td class="w nm">${x ? esc(x.p.name) : ''}</td><td class="w g">${x ? x.p.grade : ''}</td><td class="w"></td><td class="w c">${box}</td><td class="w c"></td><td class="w"></td><td class="w"></td></tr>`; }).join('');
    return `<div class="sheet">${sheetHead(`${c.pos} GROUP · WEEKLY COACH SHEET`, `Grade ${c.grade} plan · week of ${dlab(r[2])} · ${r[3]}${r[4] ? ' · TEST WEEK' : ''}${r[5] ? ' · DELOAD' : ''}`, c, r)}
      ${r[6] ? `<div class="sh-ms"><b>MILESTONE:</b> ${esc(r[6].split(' | ').join(' · '))}</div>` : ''}
      ${planBlock(c.pos, c.grade, c.week)}
      <div class="sh-h">COACH FILLS IN, ONE ROW PER PLAYER</div>
      <table class="sh-t"><thead><tr><th style="width:17%">PLAYER</th><th style="width:5%">GR</th><th style="width:15%">${r[4] ? 'TEST RESULTS' : 'LIFT / DRILL DONE'}</th><th style="width:7%">FILM</th><th style="width:9%">EFFORT 1–5</th><th>WORK ON THIS WEEK</th><th style="width:20%">PARENT / PLAYER NOTE</th></tr></thead><tbody>${rows}</tbody></table>
      <div class="sh-h">GROUP NOTES</div>${line(3)}${sheetFoot}</div>`;
  }
  function weekPlayerSheet(c, x) {
    const r = rowAt(c.pos, c.grade, c.week), p = x.p, top = dxRows(p, x.e).filter((q) => q.gain > 0.0005).slice(0, 3);
    return `<div class="sheet">${sheetHead(`WEEKLY SHEET · ${p.name.toUpperCase()} · ${c.pos}`, `Grade ${c.grade} · week of ${dlab(r[2])} · ${r[3]}${r[4] ? ' · TEST WEEK' : ''}${r[5] ? ' · DELOAD' : ''}`, c, r)}
      ${r[6] ? `<div class="sh-ms"><b>MILESTONE:</b> ${esc(r[6].split(' | ').join(' · '))}</div>` : ''}
      ${planBlock(c.pos, c.grade, c.week)}
      <div class="sh-h">COACH FILLS IN</div>
      <table class="sh-t">${metricHead}<tbody>${metricRows(c.pos, r, p, true)}</tbody></table>
      <div class="sh-rate">SKILL GRADE 1–5: TECHNIQUE <span class="fill-in s"></span> FOOTBALL IQ <span class="fill-in s"></span> EFFORT <span class="fill-in s"></span> FILM STUDY <span class="fill-in s"></span></div>
      <div class="sh-h">WORK ON THIS WEEK (COACH WRITES, PLAYER AND PARENT KEEP THIS HALF)</div>
      ${top.length ? `<div class="sh-sug">Model suggests starting with: ${top.map((q) => esc(q.name.toLowerCase())).join(', ')}.</div>` : ''}${line(3)}
      <div class="sh-h">KEEP DOING</div>${line(1)}<div class="sh-h">PARENT: HOW TO HELP THIS WEEK</div>${line(1)}${sheetFoot}</div>`;
  }
  function quarterSheet(c, x) {
    const p = x.p, q = Math.ceil(c.week / 13), w0 = (q - 1) * 13 + 1, w1 = Math.min(52, q * 13);
    const r0 = rowAt(c.pos, c.grade, w0), r1 = rowAt(c.pos, c.grade, w1);
    const miles = []; for (let k = w0; k <= w1; k++) { const rr = rowAt(c.pos, c.grade, k); if (rr[6]) miles.push(`<li><b>${dlab(rr[2])}:</b> ${esc(rr[6].split(' | ').join(' · '))}</li>`); }
    const top = dxRows(p, x.e).filter((z) => z.gain > 0.0005).slice(0, 3);
    const mt = D.pos[c.pos].metrics, vs = p.vals && p.vals[c.pos] || {};
    const trs = mt.map((m, i) => { if (m.id === 'height') return ''; const have = vs[m.id] != null ? fmtV(posM(c.pos).find((z) => z.id === m.id) || m, vs[m.id]) : '';
      return `<tr><td><b>${esc(m.label)}</b> <span class="mu">${esc(m.unit)}</span></td><td class="w">${esc(have)}</td><td class="w"></td><td class="n">${esc(mv(r1, i, 'p25'))}</td><td class="n"><b>${esc(mv(r1, i, 'target'))}</b></td><td>${box} AHEAD ${box} ON TRACK ${box} BEHIND</td></tr>`; }).join('');
    return `<div class="sheet">${sheetHead(`QUARTERLY REPORT · ${p.name.toUpperCase()} · ${c.pos}`, `Grade ${c.grade} · quarter ${q} · ${dlab(r0[2])} to ${dlab(r1[2])}`, c, r1)}
      <div class="sh-h">MEASURABLES (TARGETS ARE FOR THE LAST WEEK OF THE QUARTER)</div>
      <table class="sh-t"><thead><tr><th>METRIC</th><th>START OF QUARTER</th><th>END OF QUARTER</th><th>D1 25TH</th><th>D1 TARGET</th><th>STATUS</th></tr></thead><tbody>${trs}</tbody></table>
      <div class="sh-two"><div><div class="sh-h">ACADEMICS AND ELIGIBILITY</div><div class="sh-kv">Core GPA <span class="fill-in s">${p.gpa.toFixed(2)}</span> Cores done <span class="fill-in s"></span> of 16</div><div class="sh-kv">${box} On pace for 10/7 ${box} Tutor needed ${box} Counselor meeting set</div>
        <div class="sh-h">EXPOSURE</div><div class="sh-kv">Schools emailed <span class="fill-in s"></span> Replies <span class="fill-in s"></span> Camps attended <span class="fill-in s"></span></div><div class="sh-kv">${box} Film updated ${box} Laser 40 on file ${box} Profile current</div><div class="sh-kv">Competition tier <b>${tierOf(p).k}</b> · production index <b>${PROD_POS.includes(p.pos) ? prodOf(p) : '–'}</b> · real stats <span class="fill-in"></span></div></div>
        <div><div class="sh-h">COACH RATING 1–5</div><div class="sh-kv">Technique <span class="fill-in s"></span> Football IQ <span class="fill-in s"></span></div><div class="sh-kv">Effort <span class="fill-in s"></span> Leadership <span class="fill-in s"></span></div><div class="sh-kv">Durability <span class="fill-in s"></span> Film study <span class="fill-in s"></span></div>
        <div class="sh-h">COACH'S TIER OPINION</div><div class="sh-kv">${box} P4 ${box} G5 ${box} FCS ${box} D2 ${box} D3 ${box} NAIA / JUCO</div><div class="sh-kv">Best position now <span class="fill-in"></span></div></div></div>
      ${miles.length ? `<div class="sh-h">THIS QUARTER'S MILESTONES</div><ul class="sh-ul">${miles.join('')}</ul>` : ''}
      <div class="sh-h">TOP PRIORITIES FOR NEXT QUARTER</div>${top.length ? `<div class="sh-sug">Model suggests: ${top.map((z) => esc(z.name.toLowerCase() + ': ' + z.now + ' to ' + z.goal)).join('; ')}.</div>` : ''}${line(3)}
      <div class="sh-h">COACH COMMENTS FOR PARENT AND PLAYER</div>${line(3)}${sheetFoot}</div>`;
  }
  const TIERINFO = [
    ['P4', 'Power 4 FBS (full scholarships)', 'Needs elite size and speed for the position and film against top competition. Contact is mostly by invitation to their camps. Do not pass on a better-fit lower level to chase it.'],
    ['G5', 'Group of 5 FBS (full scholarships)', 'Reachable for players who test at or near the D1 target line. Target schools within a day\'s drive that run camps and recruit your region.'],
    ['FCS', 'FCS (partial scholarships, common walk-on route)', 'Best fit for players at the D1 25th-percentile line who are still growing. Strong academics help with aid stacking.'],
    ['D2/D3/NAIA', 'Division II, III, NAIA and JUCO', 'Most players who play in college land here. Look for roster need at your position, academic fit, and coaches who answer. Academic aid can make D3 cost-competitive.']];
  function fitSheet(c, x) {
    const p = x.p, t = x.e.t, vals = Object.assign({}, x.e.inp.values), pr = projected(p), pt = tiers(pr);
    const probs = [t.p4, t.g5, t.fcs, t.pwo], fut = [pt.p4, pt.g5, pt.fcs, pt.pwo];
    let safe = 0; probs.forEach((v, i) => { if (v > probs[safe]) safe = i; });
    const role = (i) => (i < safe - 1 ? 'REACH+' : i === safe - 1 ? 'REACH' : i === safe ? 'TARGET' : i === safe + 1 ? 'SAFETY' : 'SAFETY');
    const first = ['REACH+', 'REACH', 'TARGET', 'SAFETY'];
    const fit = PF.fit({ grade: p.grade, week: p.week, values: vals, height: vals.height, wingspan: p.wing && p.wing[p.pos] != null ? +p.wing[p.pos] : (vals.height != null ? vals.height + 2 : null), current: POS_LIST.slice(0, 8).includes(p.pos) ? p.pos : null });
    const alt = fit.ranked.slice(0, 3).map((z) => z.pos).join(', ');
    const split = { 'REACH+': 2, REACH: 8, TARGET: 16, SAFETY: 16 };
    const rows = TIERINFO.map((z, i) => `<tr><td><b>${z[0]}</b><br><span class="mu">${esc(z[1])}</span></td><td class="n">${pctS(probs[i])}%<br><span class="mu">≈ ${(probs[i] * 500).toFixed(probs[i] * 500 < 10 ? 1 : 0)} / 500</span></td><td class="n">${pctS(fut[i])}%</td><td><b>${role(i)}</b></td><td>${esc(z[2])}</td></tr>`).join('');
    const blank = Array.from({ length: 8 }, () => '<tr><td class="w"></td><td class="w"></td><td class="w"></td><td class="w"></td><td class="w"></td></tr>').join('');
    return `<div class="sheet">${sheetHead(`WHERE TO LOOK · ${p.name.toUpperCase()} · ${c.pos}`, `Grade ${p.grade} · class of ${2026 + (13 - p.grade)} · ${p.gpa.toFixed(2)} core GPA`, c, null)}
      <div class="sh-h">WHAT THE MODEL SAYS TODAY (ESTIMATE FOR PLAYERS WITH THIS PROFILE)</div>
      <table class="sh-t"><thead><tr><th>LEVEL</th><th>CHANCE NOW</th><th>SENIOR YR WITH PLAN</th><th>FOR YOUR LIST</th><th>WHAT TO DO</th></tr></thead><tbody>${rows}</tbody></table>
      <div class="sh-sug">Most likely landing level now: <b>${TIERINFO[safe][0]}</b>. Any D1 (P4, G5 or FCS): ${pctS(t.d1)}% now, ${pctS(pt.d1)}% by senior year with the plan. Positions that fit this body and these numbers best: ${esc(alt)}.</div>
      <div class="sh-h">BUILD A 40-SCHOOL LIST FROM THESE LEVELS</div>
      <div class="sh-kv">About ${split['REACH+'] + split.REACH} reach schools, ${split.TARGET} target, ${split.SAFETY} safety. Move up a level only when a coach replies, invites you to camp, or your verified numbers pass that level's line.</div>
      <div class="sh-h">CHECK EACH SCHOOL BEFORE IT GOES ON THE LIST</div>
      <div class="sh-it">${box}<span>Roster need: how many ${c.pos}s graduate in the next two years, and how deep is the room?</span></div>
      <div class="sh-it">${box}<span>Size and speed match: do their ${c.pos}s look like you now or at senior year?</span></div>
      <div class="sh-it">${box}<span>Academic fit: your major is offered and your core GPA clears their admission line.</span></div>
      <div class="sh-it">${box}<span>Distance and cost: can the family afford camps and an unofficial visit?</span></div>
      <div class="sh-it">${box}<span>Contact: the position coach has your film and has answered once.</span></div>
      <div class="sh-h">SCHOOLS TO CONTACT</div>
      <table class="sh-t"><thead><tr><th>SCHOOL</th><th>LEVEL</th><th>POSITION COACH</th><th>EMAILED (DATE)</th><th>REPLY / CAMP</th></tr></thead><tbody>${blank}</tbody></table>
      <div class="sh-h">COACH NOTES ON TIER AND FIT</div>${line(2)}${sheetFoot}</div>`;
  }
  function renderPrint() {
    const c = PR(), r = rowAt(c.pos, c.grade, c.week); if (!r) return;
    ['week', 'quarter', 'fit'].forEach((k) => $('pr-s-' + k).classList.toggle('active', c.sheet === k));
    ['group', 'player'].forEach((k) => $('pr-c-' + k).classList.toggle('active', c.scope === k));
    $('pr-pos').innerHTML = POS_LIST.map((k) => `<option value="${k}" ${k === c.pos ? 'selected' : ''}>${k} · ${esc(M.POSITIONS[k].name.toUpperCase())}</option>`).join('');
    $('pr-grade').innerHTML = [9, 10, 11, 12].map((g) => `<option value="${g}" ${g === c.grade ? 'selected' : ''}>GRADE ${g}</option>`).join('');
    $('pr-week').innerHTML = D.pos[c.pos].rows.filter((z) => z[0] === c.grade).map((z) => `<option value="${z[1]}" ${z[1] === c.week ? 'selected' : ''}>WEEK OF ${dlab(z[2])}${z[4] ? ' · TEST' : ''}</option>`).join('');
    const ro = S.roster || [];
    $('pr-who').innerHTML = `<option value="active" ${c.who === 'active' ? 'selected' : ''}>ACTIVE PROSPECT · ${esc(S.p.name.toUpperCase())} (${S.p.pos})</option>` + ro.map((z, i) => `<option value="${i}" ${String(c.who) === String(i) ? 'selected' : ''}>${esc(z.name.toUpperCase())} (${z.pos})</option>`).join('');
    $('pr-who-wrap').classList.toggle('hidden', c.scope === 'group');
    $('pr-team').value = c.team; $('pr-coach').value = c.coach;
    // player scope uses the chosen player's position and grade
    let html = '';
    if (c.sheet === 'week' && c.scope === 'group') html = weekGroupSheet(c);
    else {
      let pl = prPlayers(); const cc = Object.assign({}, c);
      if (c.scope === 'player') { cc.pos = pl[0].p.pos; }
      if (!pl.length) pl = [{ p: Object.assign(newProspect(), { name: '', pos: c.pos, grade: c.grade, week: c.week }), e: null }].map((z) => { z.p.vals = {}; z.e = evalP(Object.assign({}, z.p, { coresPace: true })); return z; });
      html = pl.map((x) => (c.sheet === 'week' ? weekPlayerSheet(cc, x) : c.sheet === 'quarter' ? quarterSheet(cc, x) : fitSheet(cc, x))).join('');
    }
    $('print-sheet').innerHTML = html;
  }
  function printNow() { try { window.print(); } catch (e) { /* blocked */ } $('pr-hint').classList.remove('hidden'); }

  // ----- max bench -> estimated reps of 225 (most players know a max, not a 225 rep test)
  const benchEst = (max) => { if (!(max > 0)) return null; const ep = Math.max(0, 30 * (max / 225 - 1)), br = max <= 225 ? 0 : Math.max(0, 37 - 36 * 225 / max), lo = Math.min(ep, br), hi = Math.max(ep, br); return { reps: Math.round((ep + br) / 2), lo: Math.floor(lo), hi: Math.ceil(hi) }; };
  function renderMaxCalc() {
    const v = parseFloat($('mx-in').value), r = benchEst(v), has = posM(S.p.pos).some((m) => m.id === 'bench');
    $('mx-out').innerHTML = r ? (r.reps === 0 ? 'ABOUT <b>0</b> REPS AT 225 LB (MAX IS AT OR UNDER 225)' : `ABOUT <b>${r.reps}</b> REPS AT 225 LB <span style="color:var(--ink-muted)">(RANGE ${r.lo}–${r.hi})</span>`) : 'ENTER YOUR ONE-REP MAX IN POUNDS';
    $('mx-use').disabled = !r || !has; $('mx-use').textContent = has ? 'USE AS MY BENCH' : `${S.p.pos} HAS NO BENCH TEST`;
  }

  // ----- input wiring
  function wire() {
    $('in-name').addEventListener('input', () => { S.p.name = $('in-name').value; save(); renderEstimator(); if (S.tab === 'manual') renderOutreach(); });
    $('in-grade').addEventListener('change', () => { S.p.grade = +$('in-grade').value; S.led.grade = S.p.grade; save(); buildSliders(); renderAll(); });
    $('in-week').addEventListener('change', () => { S.p.week = +$('in-week').value; save(); buildSliders(); renderAll(); });
    $('sl-wing').addEventListener('input', () => { S.p.wing[S.p.pos] = +$('sl-wing').value; $('out-wing').innerHTML = `${M.fmtHt(+$('sl-wing').value)}<span class="unit">FT-IN</span>`; save(); renderEstimator(); });
    $('sl-gpa').addEventListener('input', () => { S.p.gpa = +$('sl-gpa').value; $('out-gpa').innerHTML = `${S.p.gpa.toFixed(2)}<span class="unit">GPA</span>`; save(); renderEstimator(); if (S.tab === 'manual') renderOutreach(); });
    $('sl-adh').addEventListener('input', () => { S.p.adh = +$('sl-adh').value; $('out-adh').innerHTML = `${S.p.adh}<span class="unit">%</span>`; save(); renderEstimator(); });
    ['p4', 'g5', 'fcs', 'other'].forEach((k) => $('o_' + k).addEventListener('input', () => { S.p.offers[k] = Math.max(0, parseInt($('o_' + k).value || '0', 10) || 0); save(); renderEstimator(); }));
    $('ledger-pos').addEventListener('change', () => { S.led.pos = $('ledger-pos').value; save(); renderLedger(); });
    $('ledger-wk-slider').addEventListener('input', () => { S.led.week = +$('ledger-wk-slider').value; save(); renderLedger(); });
    ['out-school', 'out-coach', 'out-hudl'].forEach((id) => $(id).addEventListener('input', () => renderOutreach()));
        $('roster-search').addEventListener('input', renderRoster);
    $('mx-in').addEventListener('input', renderMaxCalc);
    $('sl-prod').addEventListener('input', () => { S.p.prod = +$('sl-prod').value; save(); renderEstimator(); if (S.tab === 'manual') renderOutreach(); });
    $('out-stats').addEventListener('input', () => { S.p.stats = $('out-stats').value; save(); renderOutreach(); });
    [['pr-pos', 'pos'], ['pr-grade', 'grade'], ['pr-week', 'week'], ['pr-who', 'who']].forEach(([id, k]) => $(id).addEventListener('change', () => { PR()[k] = k === 'grade' || k === 'week' ? +$(id).value : $(id).value; if (k === 'grade') PR().week = Math.min(PR().week, 52); save(); renderPrint(); }));
    $('pr-team').addEventListener('input', () => { PR().team = $('pr-team').value; save(); renderPrint(); }); $('pr-coach').addEventListener('input', () => { PR().coach = $('pr-coach').value; save(); renderPrint(); });
    $('guide-sel').addEventListener('change', () => { S.guide = $('guide-sel').value; save(); renderGuide(); });
    $('cmd-input').addEventListener('input', () => { cmdSel = 0; renderCmd(); });
    $('cmd-input').addEventListener('keydown', (e) => { if (e.key === 'ArrowDown') { cmdSel = Math.min(cmdItems.length - 1, cmdSel + 1); renderCmd(); e.preventDefault(); } else if (e.key === 'ArrowUp') { cmdSel = Math.max(0, cmdSel - 1); renderCmd(); e.preventDefault(); } else if (e.key === 'Enter') { const it = cmdItems[cmdSel]; closeCmd(); if (it) it[2](); } });
    $('cc_type').innerHTML = Object.keys(CC.TYPES).map((k) => `<option value="${k}">${esc(CC.TYPES[k].label)}</option>`).join(''); $('cc_type').addEventListener('change', () => { $('cc_skill').style.display = $('cc_type').value === 'skill' ? 'grid' : 'none'; });
    document.addEventListener('keydown', (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); if ($('cmd-modal').classList.contains('hidden')) openCmd(); else closeCmd(); return; }
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) { if (e.key === 'Escape') { closeCmd(); $('csv-modal').classList.add('hidden'); } return; }
      if (e.key === '/') { e.preventDefault(); if (S.tab === 'roster') $('roster-search').focus(); else openCmd(); }
      else if (e.key === '1') tab('simulator'); else if (e.key === '2') tab('ledger'); else if (e.key === '3') tab('manual'); else if (e.key === '4') tab('roster'); else if (e.key === '5') tab('print');
      else if (e.key.toLowerCase() === 't') theme(); else if (e.key.toLowerCase() === 'r') reset(); else if (e.key === 'Escape') { closeCmd(); $('csv-modal').classList.add('hidden'); }
    });
    window.addEventListener('hashchange', () => { const h = location.hash.slice(1); if (['simulator', 'ledger', 'manual', 'roster', 'print'].includes(h) && h !== S.tab) tab(h); });
  }
  function init2() {
    document.documentElement.classList.toggle('dark', S.dark); $('theme-label').textContent = S.dark ? 'DAY FILM' : 'NIGHT FILM';
    $('ledger-pos').innerHTML = POS_LIST.map((k) => `<option value="${k}">${k} · ${esc(M.POSITIONS[k].name.toUpperCase())}</option>`).join(''); $('ledger-pos').value = S.led.pos;
    $('guide-sel').innerHTML = GUIDES.map((g) => `<option value="${g.id}">${esc(g.id + ' · ' + g.title.replace(/^#\s*/, '').slice(0, 80))}</option>`).join('');
    wireDrop(); buildPosStrip(); buildSliders(); syncInputs(); tab(S.tab);
  }
  function decodeRoadmap(d) { if (!d.enc) return d; const Sx = d.S, f = (a) => a.map((i) => Sx[i]); Object.keys(d.pos).forEach((k) => { const P = d.pos[k]; P.rows.forEach((r) => { for (let n = 1; n <= 4; n++) r[r.length - n] = f(r[r.length - n]); }); ['stat', 'recruit', 'train', 'fit', 'extra', 'lower'].forEach((m) => Object.keys(P[m]).forEach((x) => { P[m][x] = f(P[m][x]); })); }); Object.keys(d.days).forEach((x) => { d.days[x] = f(d.days[x]); }); d.enc = 0; d.S = null; return d; }
  Promise.all([fetch('roadmap-data.json').then((r) => r.json()), fetch('guides.json').then((r) => r.json())]).then(([d, g]) => {
    D = decodeRoadmap(d); GUIDES = g; $('loading').classList.add('hidden'); wire();
    const h = location.hash.slice(1); if (['simulator', 'ledger', 'manual', 'roster', 'print'].includes(h)) S.tab = h;
    init2();
  }).catch((e) => { $('loading').innerHTML = '<div class="panel-body mono" style="color:var(--sig-red)">COULD NOT LOAD DATA: ' + esc(e.message) + '</div>'; });
})();
