/* D1 probability model + weekly development ranges.
 * One source of truth for calculator/index.html and tools/gen_weekly.js.
 *
 * HONESTY NOTES (also in 10-calculator-and-honest-odds.md):
 *  - PRIORS come from NCAA research (any NCAA 7.5%, D1 3.0%). FBS (1.6%) and P4 (0.8%) are DERIVED ESTIMATES.
 *  - Per-position population means/SDs, selection weights, offer likelihood ratios and factor multipliers
 *    are MODEL ASSUMPTIONS, not measured data. Output is a structured estimate, not a prediction.
 *  - Metrics are combined with a correlation discount so they are not double-counted.
 */
(function (root) {
  // ---- Base rates -------------------------------------------------------
  const LEVELS = {
    ncaa: { label: 'Any NCAA program (D1/D2/D3)', prior: 0.075, k: 1.89, src: 'NCAA research, 2022-23' },
    d1:   { label: 'Division I (FBS or FCS)',       prior: 0.030, k: 2.27, src: 'NCAA research, 2022-23' },
    fbs:  { label: 'FBS',                           prior: 0.016, k: 2.53, src: 'Derived estimate (D1 split by draft-eligible counts)' },
    p4:   { label: 'Power-4 conference',            prior: 0.008, k: 2.74, src: 'Derived estimate' },
  };
  // k = mean z of the top-q slice of a normal population (q = prior): how far above average a typical signee sits.
  const RELIABILITY = { 9: 0.45, 10: 0.6, 11: 0.85, 12: 1.0 }; // younger metrics predict less
  const SPREAD_BY_GRADE = { 9: 1.35, 10: 1.25, 11: 1.12, 12: 1.0 }; // late bloomers widen early ranges
  const Z = { p10: -1.2816, p25: -0.6745, p50: 0, p75: 0.6745, p90: 1.2816 };

  // ---- Per-position metrics ---------------------------------------------
  // mean/sd: HS varsity players at the position, at START of senior year (assumption).
  // dir: +1 higher is better, -1 lower is better. w: how strongly the metric selects signees (0-1).
  // gain: raw change from start of 9th grade to start of 12th grade (positive = bigger number).
  const m = (id, label, unit, dir, mean, sd, w, gain, step) => ({ id, label, unit, dir, mean, sd, w, gain, step: step || 1 });
  const POSITIONS = {
    QB: { name: 'Quarterback', metrics: [
      m('height', 'Height', 'ft-in', 1, 71.5, 2.4, 0.35, 3, 0.5), m('weight', 'Weight', 'lb', 1, 180, 22, 0.30, 25, 1),
      m('forty', '40-yd dash (laser)', 's', -1, 4.95, 0.25, 0.35, -0.25, 0.01), m('vertical', 'Vertical', 'in', 1, 28, 4, 0.30, 4, 0.5),
      m('throwvel', 'Throw velocity (radar)', 'mph', 1, 50, 5, 0.55, 8, 1)] },
    RB: { name: 'Running Back', metrics: [
      m('height', 'Height', 'ft-in', 1, 69.5, 2.5, 0.20, 3, 0.5), m('weight', 'Weight', 'lb', 1, 185, 24, 0.30, 28, 1),
      m('forty', '40-yd dash (laser)', 's', -1, 4.80, 0.22, 0.60, -0.28, 0.01), m('vertical', 'Vertical', 'in', 1, 31, 4.5, 0.50, 4.5, 0.5),
      m('agility', '5-10-5 shuttle', 's', -1, 4.50, 0.25, 0.40, -0.20, 0.01)] },
    WR: { name: 'Wide Receiver', metrics: [
      m('height', 'Height', 'ft-in', 1, 70.5, 2.6, 0.40, 3, 0.5), m('weight', 'Weight', 'lb', 1, 168, 20, 0.25, 25, 1),
      m('forty', '40-yd dash (laser)', 's', -1, 4.80, 0.20, 0.65, -0.28, 0.01), m('vertical', 'Vertical', 'in', 1, 31, 4.5, 0.50, 4.5, 0.5),
      m('agility', '5-10-5 shuttle', 's', -1, 4.45, 0.22, 0.40, -0.20, 0.01)] },
    TE: { name: 'Tight End', metrics: [
      m('height', 'Height', 'ft-in', 1, 73.5, 2.3, 0.50, 3, 0.5), m('weight', 'Weight', 'lb', 1, 210, 26, 0.40, 35, 1),
      m('forty', '40-yd dash (laser)', 's', -1, 5.00, 0.25, 0.45, -0.28, 0.01), m('vertical', 'Vertical', 'in', 1, 27, 4.5, 0.35, 4, 0.5),
      m('agility', '5-10-5 shuttle', 's', -1, 4.70, 0.25, 0.25, -0.20, 0.01)] },
    OL: { name: 'Offensive Line', metrics: [
      m('height', 'Height', 'ft-in', 1, 73.5, 2.6, 0.50, 3, 0.5), m('weight', 'Weight', 'lb', 1, 250, 38, 0.65, 45, 1),
      m('forty', '40-yd dash (laser)', 's', -1, 5.35, 0.30, 0.30, -0.30, 0.01), m('vertical', 'Vertical', 'in', 1, 24, 4.5, 0.30, 4, 0.5),
      m('bench', 'Bench press 225 lb', 'reps', 1, 9, 4, 0.35, 8, 1)] },
    DL: { name: 'Defensive Line', metrics: [
      m('height', 'Height', 'ft-in', 1, 72.5, 2.6, 0.40, 3, 0.5), m('weight', 'Weight', 'lb', 1, 220, 38, 0.50, 40, 1),
      m('forty', '40-yd dash (laser)', 's', -1, 5.00, 0.30, 0.50, -0.30, 0.01), m('vertical', 'Vertical', 'in', 1, 27, 4.5, 0.40, 4, 0.5),
      m('bench', 'Bench press 225 lb', 'reps', 1, 10, 4, 0.30, 8, 1)] },
    LB: { name: 'Linebacker', metrics: [
      m('height', 'Height', 'ft-in', 1, 71, 2.3, 0.30, 3, 0.5), m('weight', 'Weight', 'lb', 1, 198, 24, 0.40, 30, 1),
      m('forty', '40-yd dash (laser)', 's', -1, 4.85, 0.22, 0.50, -0.28, 0.01), m('vertical', 'Vertical', 'in', 1, 30, 4.5, 0.45, 4.5, 0.5),
      m('agility', '5-10-5 shuttle', 's', -1, 4.55, 0.22, 0.35, -0.20, 0.01)] },
    DB: { name: 'Defensive Back', metrics: [
      m('height', 'Height', 'ft-in', 1, 70, 2.5, 0.35, 3, 0.5), m('weight', 'Weight', 'lb', 1, 165, 20, 0.30, 25, 1),
      m('forty', '40-yd dash (laser)', 's', -1, 4.75, 0.20, 0.65, -0.27, 0.01), m('vertical', 'Vertical', 'in', 1, 31, 4.5, 0.55, 4.5, 0.5),
      m('agility', '5-10-5 shuttle', 's', -1, 4.45, 0.20, 0.45, -0.20, 0.01)] },
    K: { name: 'Kicker', metrics: [
      m('fgrange', 'Max FG range (practice)', 'yd', 1, 38, 8, 0.65, 12, 1), m('fgpct', 'FG % inside 40 yd', '%', 1, 62, 12, 0.50, 10, 1),
      m('touchback', 'Kickoff touchback rate', '%', 1, 20, 15, 0.50, 20, 1)] },
    P: { name: 'Punter', metrics: [
      m('puntdist', 'Average punt distance', 'yd', 1, 35, 5, 0.60, 7, 0.5), m('hang', 'Hang time', 's', 1, 3.8, 0.35, 0.65, 0.45, 0.05),
      m('optime', 'Operation time (snap to kick)', 's', -1, 2.4, 0.25, 0.40, -0.25, 0.01)] },
    LS: { name: 'Long Snapper', metrics: [
      m('snaptime', 'Punt snap time', 's', -1, 0.85, 0.08, 0.65, -0.08, 0.01), m('snapacc', 'Snap accuracy', '%', 1, 70, 12, 0.50, 12, 1),
      m('weight', 'Weight', 'lb', 1, 215, 30, 0.30, 30, 1)] },
  };

  // ---- Season weights for weekly development ----------------------------
  // Week 1 = first week of August (school-year start). 52 weeks per grade-year.
  function phaseOf(week) {
    if (week <= 16) return 'In-season (maintain, film, outreach)';
    if (week <= 26) return 'Base block (mobility, tempo, technique)';
    if (week <= 44) return 'Build block (strength + speed)';
    return 'Peak block (camps, testing)';
  }
  function seasonWeight(week) { return week <= 16 ? 0.5 : week <= 26 ? 0.6 : week <= 44 ? 1.6 : 1.2; }
  const WEIGHT_SUM = (function () { let s = 0; for (let w = 1; w <= 52; w++) s += seasonWeight(w); return s; })();
  const YEAR_SHARE = { 9: 0.36, 10: 0.36, 11: 0.28, 12: 0.08 }; // share of 9->12 gain realised in each grade-year

  // Age-adjusted population mean at the END of (grade, week).
  function popMean(metric, grade, week) {
    const start12 = metric.mean;
    const base9 = start12 - metric.gain;
    let v = base9;
    for (let g = 9; g < grade; g++) v += metric.gain * YEAR_SHARE[g];
    let cum = 0;
    for (let w = 1; w <= week; w++) cum += seasonWeight(w);
    v += metric.gain * YEAR_SHARE[grade] * (cum / WEIGHT_SUM);
    return v;
  }

  // Distribution of athletes who ultimately reach `level`, at (grade, week).
  function prospectRange(metric, grade, week, level) {
    const mu = popMean(metric, grade, week);
    const shift = metric.w * LEVELS[level].k * metric.sd;
    const center = mu + metric.dir * shift;
    const sd = 0.85 * metric.sd * SPREAD_BY_GRADE[grade];
    const out = { pop: mu, center: center };
    // 'floor' is the WORSE side regardless of direction.
    out.floor = center + metric.dir * Z.p10 * sd;
    out.p25 = center + metric.dir * Z.p25 * sd;
    out.target = center;
    out.p75 = center + metric.dir * Z.p75 * sd;
    out.stretch = center + metric.dir * Z.p90 * sd;
    return out;
  }

  // ---- Probability model -------------------------------------------------
  const logit = (p) => Math.log(p / (1 - p));
  const sigmoid = (x) => 1 / (1 + Math.exp(-x));
  const OFFER_LR = {   // likelihood ratio by effective offer count: [0, 1, 2, 3+]
    ncaa: [1, 12, 30, 80], d1: [1, 25, 60, 150], fbs: [1, 30, 80, 200], p4: [1, 40, 100, 250],
  };
  function interp(table, n) {
    if (n <= 0) return table[0];
    if (n >= 3) return table[3];
    const lo = Math.floor(n), f = n - lo;
    return table[lo] * Math.pow(table[lo + 1] / table[lo], f); // geometric interpolation
  }
  function effectiveOffers(level, o) {
    const p4 = o.p4 || 0, g5 = o.g5 || 0, fcs = o.fcs || 0, other = o.other || 0;
    if (level === 'ncaa') return p4 + g5 + fcs + other;
    if (level === 'd1') return p4 + g5 + fcs;
    if (level === 'fbs') return p4 + g5 + 0.3 * fcs;
    return p4 + 0.3 * g5; // p4
  }
  // Factor likelihood ratios. Every one is an assumption; see doc.
  const FACTORS = {
    gpa: [['Below 2.3 core GPA (not on track to qualify)', 0.15], ['2.3 - 2.99', 1.0], ['3.0 - 3.49', 1.25], ['3.5 or higher', 1.5]],
    cores: [['Behind on NCAA core courses / 10-7', 0.3], ['On pace', 1.0]],
    honors: [['None', 1.0], ['All-conference / all-district', 1.6], ['All-state / top-ranked in state', 2.5]],
    verified: [['Numbers are self-reported or hand-timed', 0.7], ['Laser/verified at a credible event', 1.3]],
    camps: [['0 camps with D1 staff', 0.8], ['1-2 camps', 1.1], ['3+ camps', 1.4]],
    outreach: [['Fewer than 10 schools contacted', 0.7], ['10 - 39 schools', 1.0], ['40+ personalized contacts', 1.3]],
    injury: [['Healthy', 1.0], ['Injury limiting training / games', 0.6]],
  };

  // inputs: {position, grade, week, values:{metricId:number}, gpaIdx, coresIdx, honorsIdx, verifiedIdx, campsIdx,
  //          outreachIdx, injuryIdx, offers:{p4,g5,fcs,other}}
  function probabilities(inp) {
    const pos = POSITIONS[inp.position];
    const grade = inp.grade, rho = RELIABILITY[grade];
    const hasOffers = ((inp.offers && (inp.offers.p4 + inp.offers.g5 + inp.offers.fcs + inp.offers.other)) || 0) > 0;
    const c = hasOffers ? 0.3 : 0.5; // offers already encode the athletic evaluation, so metrics count less
    let lnFactors = 0;
    const factorParts = [];
    const pick = (key, idx) => { const f = FACTORS[key][idx]; lnFactors += Math.log(f[1]); factorParts.push({ key, label: f[0], lr: f[1] }); };
    pick('gpa', inp.gpaIdx); pick('cores', inp.coresIdx); pick('honors', inp.honorsIdx); pick('verified', inp.verifiedIdx);
    pick('camps', inp.campsIdx); pick('outreach', inp.outreachIdx); pick('injury', inp.injuryIdx);

    const res = {}, detail = {};
    ['ncaa', 'd1', 'fbs', 'p4'].forEach((L) => {
      let S = 0; const per = [];
      pos.metrics.forEach((mt) => {
        const x = inp.values[mt.id];
        if (x === undefined || x === null || Number.isNaN(x)) return;
        const mu = popMean(mt, grade, inp.week);
        let z = mt.dir * (x - mu) / mt.sd;
        z = Math.max(-3, Math.min(3.5, z));
        const d = mt.w * LEVELS[L].k;
        const llr = d * (z - d / 2);
        S += llr; per.push({ id: mt.id, z, llr });
      });
      const nEff = effectiveOffers(L, inp.offers || {});
      const lnOffer = Math.log(interp(OFFER_LR[L], nEff));
      const lo = logit(LEVELS[L].prior) + c * rho * S + lnFactors + lnOffer;
      res[L] = sigmoid(lo);
      detail[L] = { metricLogLR: S, metricContribution: c * rho * S, lnFactors, lnOffer, per };
    });
    // enforce nesting: P4 <= FBS <= D1 <= NCAA
    res.d1 = Math.min(res.d1, res.ncaa); res.fbs = Math.min(res.fbs, res.d1); res.p4 = Math.min(res.p4, res.fbs);
    return { p: res, detail, factorParts, hasOffers };
  }

  // What-if levers: change in P(D1) for single improvements.
  function levers(inp) {
    const base = probabilities(inp).p.d1;
    const out = [];
    const clone = () => JSON.parse(JSON.stringify(inp));
    const pos = POSITIONS[inp.position];
    pos.metrics.forEach((mt) => {
      if (inp.values[mt.id] === undefined || Number.isNaN(inp.values[mt.id])) return;
      if (mt.id === 'height') return;
      const t = clone(); const delta = mt.dir * mt.sd * 0.5;
      t.values[mt.id] = inp.values[mt.id] + delta;
      const unit = mt.unit === 's' ? mt.sd * 0.5 : mt.sd * 0.5;
      out.push({ label: 'Improve ' + mt.label + ' by ' + (Math.abs(delta) < 1 ? Math.abs(delta).toFixed(2) : Math.abs(delta).toFixed(0)) + ' ' + mt.unit, gain: probabilities(t).p.d1 - base });
    });
    const tryIt = (label, mut) => { const t = clone(); mut(t); out.push({ label, gain: probabilities(t).p.d1 - base }); };
    const o = inp.offers || { p4: 0, g5: 0, fcs: 0, other: 0 };
    tryIt('Add one written D1 scholarship offer (FCS or FBS)', (t) => { t.offers = Object.assign({ p4: 0, g5: 0, fcs: 0, other: 0 }, o); t.offers.fcs += 1; });
    if (inp.gpaIdx < 3) tryIt('Raise core GPA one band', (t) => { t.gpaIdx = inp.gpaIdx + 1; });
    if (inp.coresIdx < 1) tryIt('Get back on pace for core courses', (t) => { t.coresIdx = 1; });
    if (inp.verifiedIdx < 1) tryIt('Get laser/verified numbers at a credible event', (t) => { t.verifiedIdx = 1; });
    if (inp.campsIdx < 2) tryIt('Attend 3+ camps with D1 staff', (t) => { t.campsIdx = 2; });
    if (inp.outreachIdx < 2) tryIt('Send 40+ personalized contacts', (t) => { t.outreachIdx = 2; });
    if (inp.honorsIdx < 2) tryIt('Earn all-state / top-in-state recognition', (t) => { t.honorsIdx = 2; });
    out.sort((a, b) => b.gain - a.gain);
    return out;
  }

  // A "typical D1 signee" profile for a position at senior year (for gate tables).
  function typicalProfile(position, level, zExtra) {
    const pos = POSITIONS[position]; const v = {};
    pos.metrics.forEach((mt) => {
      const shift = mt.w * LEVELS[level].k * mt.sd + (zExtra || 0) * mt.sd;
      v[mt.id] = mt.mean + mt.dir * shift;
    });
    return v;
  }

  // Height helpers: heights are stored and modeled in inches; shown to people as feet and inches (6'1.5").
  function fmtHt(v) {
    v = Math.round(v * 2) / 2; let ft = Math.floor(v / 12), inch = v - ft * 12;
    if (inch >= 12) { ft += 1; inch = 0; }
    return ft + "'" + (inch % 1 === 0 ? String(inch) : inch.toFixed(1)) + '"';
  }
  function parseHt(raw) {
    const t = String(raw == null ? '' : raw).trim().toLowerCase(); if (t === '') return NaN;
    let m = t.match(/^(\d{1,2})\s*(?:'|ft|feet|foot|-|\s)\s*(\d{1,2}(?:\.\d+)?)?\s*(?:"|in|inches)?$/);
    if (m) return +m[1] * 12 + (m[2] ? +m[2] : 0);
    m = t.match(/^(\d+(?:\.\d+)?)$/); if (m) { const n = +m[1]; return n >= 36 ? n : NaN; }
    return NaN;
  }
  const isHt = (mt) => mt && mt.id === 'height';
  const parseMetric = (mt, raw) => (isHt(mt) ? parseHt(raw) : (raw === '' || raw == null ? NaN : parseFloat(raw)));
  const api = { fmtHt, parseHt, parseMetric, isHt, LEVELS, POSITIONS, FACTORS, RELIABILITY, SPREAD_BY_GRADE, Z, phaseOf, seasonWeight, popMean, prospectRange, probabilities, levers, typicalProfile, effectiveOffers, OFFER_LR };
  root.D1Model = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
